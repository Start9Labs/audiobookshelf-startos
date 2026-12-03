import { T } from '@start9labs/start-sdk'
import { posix } from 'path'
import { manifest as filebrowserManifest } from 'filebrowser-quantum-startos/startos/manifest'
import { manifest as nextcloudManifest } from 'nextcloud-startos/startos/manifest'
import { manifest as nextexplorerManifest } from 'nextexplorer-startos/startos/manifest'
import { Library } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const uiPort = 80
export const configPath = '/config'
export const metadataPath = '/metadata'
export const audiobooksPath = '/audiobooks'
export const podcastsPath = '/podcasts'
export const dbPath = `${configPath}/absdatabase.sqlite`
export const integrationStatePath = `${configPath}/startos-integrations.json`
export const publicPath = '/public'
export const publicApiKeyFile = 'api-key'
export const publicApiKeyPath = `${publicPath}/${publicApiKeyFile}`

export const integrationStatusScript = `
const fs = require('node:fs');
const key = fs.existsSync(process.argv[1]) && fs.readFileSync(process.argv[1], 'utf8').trim();
if (!key) process.exit(2);
fetch('http://127.0.0.1:' + process.argv[2] + '/api/libraries', {
  headers: { Authorization: 'Bearer ' + key },
  signal: AbortSignal.timeout(5000),
}).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1));
`

// Prints the database's library folder paths as JSON; [] before first setup.
export const libraryFoldersScript = `
const fs = require('node:fs');
const sqlite3 = require('/app/node_modules/sqlite3');
if (!fs.existsSync(process.argv[1])) { process.stdout.write('[]'); process.exit(0); }
const db = new sqlite3.Database(process.argv[1], sqlite3.OPEN_READONLY, (e) => {
  if (e) { console.error(e.message); process.exit(1); }
  db.all('SELECT path FROM libraryFolders', (e, rows) => {
    if (e && !/no such table/.test(e.message)) { console.error(e.message); process.exit(1); }
    process.stdout.write(JSON.stringify((rows || []).map((r) => r.path)));
    db.close(() => process.exit(0));
  });
});
`

// Every package mounts a granted volume at this path, so it must not change.
export const sharedVolumePath = (name: string) => `/mnt/volumes/${name}`

/**
 * The former names each granted volume keeps mounted. Audiobookshelf stores a
 * library folder's absolute path, and replacing a folder deletes its items with
 * their listening progress, so a renamed volume stays reachable at its old path
 * for as long as a library folder points under it.
 *
 * A former name is dropped once no folder uses it, when its volume is revoked,
 * or when a granted volume now has that name, which then owns the path.
 * Unknown folder paths keep every former name.
 */
export function formerVolumeNames(
  grants: { id: string; name: string }[],
  known: Record<string, string>,
  former: Record<string, string[]>,
  folderPaths: string[] | null,
): Record<string, string[]> {
  const current = new Set(grants.map((v) => v.name))
  const paths = folderPaths?.map(posix.normalize)
  const used = (name: string) => {
    const mountpoint = sharedVolumePath(name)
    return (
      !paths ||
      paths.some(
        (path) => path === mountpoint || path.startsWith(`${mountpoint}/`),
      )
    )
  }
  return Object.fromEntries(
    grants
      .map(({ id, name }): [string, string[]] => {
        const names = new Set(former[id] ?? [])
        if (known[id] && known[id] !== name) names.add(known[id])
        return [id, [...names].filter((n) => !current.has(n) && used(n))]
      })
      .filter(([, names]) => names.length),
  )
}

export const passwordOpts = { charset: 'a-z,A-Z,0-9', len: 24 }

export const configMounts = sdk.Mounts.of().mountVolume({
  volumeId: 'config',
  subpath: null,
  mountpoint: configPath,
  readonly: false,
})

export const libraryTitles = {
  nextexplorer: i18n('NextExplorer'),
  filebrowser: i18n('FileBrowser Quantum'),
  nextcloud: i18n('Nextcloud'),
}

export const outsideNextcloudData = (library: Library, subpath: string) =>
  library === 'nextcloud' && !/^data(\/|$)/.test(subpath)

export const mountLibrary = (
  mounts: ReturnType<typeof sdk.Mounts.of>,
  library: Library,
  subpath: string | null,
) => {
  const mountpoint = subpath ? `/mnt/${library}/${subpath}` : `/mnt/${library}`
  switch (library) {
    case 'nextexplorer':
      return mounts.mountDependency<typeof nextexplorerManifest>({
        dependencyId: 'nextexplorer',
        volumeId: 'data',
        subpath,
        mountpoint,
        readonly: true,
      })
    case 'filebrowser':
      return mounts.mountDependency<typeof filebrowserManifest>({
        dependencyId: 'filebrowser',
        volumeId: 'data',
        subpath,
        mountpoint,
        readonly: true,
      })
    case 'nextcloud':
      if (subpath && outsideNextcloudData(library, subpath)) {
        throw new Error(`${subpath} is outside Nextcloud's data folder`)
      }
      return mounts.mountDependency<typeof nextcloudManifest>({
        dependencyId: 'nextcloud',
        volumeId: 'nextcloud',
        subpath: subpath ?? 'data',
        mountpoint: subpath ? mountpoint : '/mnt/nextcloud/data',
        readonly: true,
      })
  }
}

export const canMount = (
  effects: T.Effects,
  library: Library,
  subpath: string | null,
) =>
  sdk.SubContainer.withTemp(
    effects,
    { imageId: 'audiobookshelf' },
    mountLibrary(sdk.Mounts.of(), library, subpath),
    'check-mount',
    async () => true,
  ).catch((e) => {
    console.warn(e)
    return false
  })
