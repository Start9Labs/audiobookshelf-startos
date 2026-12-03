import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const library = z
  .looseObject({
    selection: z.enum(['disabled', 'enabled']),
    value: z.looseObject({
      subfolder: z.string().min(1).nullable().catch(null),
    }),
  })
  // merge mutates what it parses, so each fallback must be a fresh object
  .catch(() => ({ selection: 'disabled' as const, value: { subfolder: null } }))

const libraryShape = z.looseObject({
  nextexplorer: library,
  filebrowser: library,
  nextcloud: library,
})

const shape = libraryShape.extend({
  integrationsEnabled: z.boolean().catch(false),
  // Shared volume id to the name it was last mounted under. Replaced whole.
  sharedVolumeNames: z.record(z.string(), z.string()).catch({}),
  // Shared volume id to former names a library folder still uses. Replaced whole.
  sharedVolumeFormerNames: z.record(z.string(), z.array(z.string())).catch({}),
})

export const libraries = libraryShape.keyof().options

export type Library = (typeof libraries)[number]

export const storeJson = FileHelper.json(
  {
    base: sdk.volumes.config,
    subpath: '/store.json',
  },
  shape,
)
