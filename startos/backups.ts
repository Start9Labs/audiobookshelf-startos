import { sdk } from './sdk'

const uuid = [8, 4, 4, 4, 12]
  .map((length) => '[0-9a-fA-F]'.repeat(length))
  .join('-')
const twoDigits = '[0-9][0-9]'
const logDate = `${twoDigits}${twoDigits}-${twoDigits}-${twoDigits}`
const stream = `/streams/${uuid}`

const metadataBackupFilter = [
  // Keep directories even when their names match an excluded filename.
  '+ */',
  // cache/items can hold original audio saved before embedding metadata.
  ...['covers', 'images'].flatMap((directory) =>
    ['jpeg', 'png', 'webp'].map(
      (extension) => `/cache/${directory}/${uuid}_[0-9]*.${extension}`,
    ),
  ),
  `/logs/daily/${logDate}.txt`,
  `/logs/scans/${logDate}_${uuid}.txt`,
  '/logs/crash_logs.txt',
  `${stream}/files.txt`,
  `${stream}/output.m3u8`,
  `${stream}/final-output.m3u8`,
  `${stream}/output-[0-9]*.ts`,
]

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('config', 'audiobooks', 'podcasts', 'public').addVolume(
    'metadata',
    { backupOptions: { delete: true, exclude: metadataBackupFilter } },
  ),
)
