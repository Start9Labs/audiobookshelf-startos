export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Audiobookshelf!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  'Initial Setup': 4,
  'Setup complete': 5,
  'Open the Web UI to create your admin account': 6,
  'Waiting for the server to respond': 7,

  // interfaces.ts
  'Web UI': 8,
  'The web interface of Audiobookshelf': 9,

  // actions/externalLibraries.ts
  'FileBrowser Quantum': 10,
  Nextcloud: 11,
  'External Libraries': 12,
  "Connect NextExplorer, FileBrowser Quantum or Nextcloud as read-only external libraries. Audiobookshelf can scan and play media stored there but cannot modify it. Uploads and podcast downloads go to Audiobookshelf's own libraries, or to a shared volume granted read/write.": 13,

  // actions/resetAdminPassword.ts
  'Reset Admin Password': 14,
  'Generate a new random password for the root admin account. Use this if you are locked out of the web interface.': 15,
  'This replaces the current root account password with a new random one.': 16,
  'Admin Password Reset': 17,
  'Your root admin password has been reset. Save these credentials in a password manager.': 18,
  Username: 19,
  Password: 20,
  NextExplorer: 21,
  "Mount only this folder, starting with its location, e.g. Files/Audiobooks, which then appears at /mnt/nextexplorer/Files/Audiobooks. Leave empty to mount all of NextExplorer's storage.": 26,
  "Mount only this folder, e.g. Audiobooks, which then appears at /mnt/filebrowser/Audiobooks. Leave empty to mount all of FileBrowser Quantum's storage.": 27,
  "Mount only this folder, e.g. data/admin/files/Audiobooks for the account named admin, which then appears at /mnt/nextcloud/data/admin/files/Audiobooks. It must start with data/. Leave empty to mount every account's files.": 28,
  'Must be a relative path, such as Audiobooks, with no leading / and no .. segments': 29,
  'The folder "${subfolder}" was not found in ${library}. Check the path, and that ${library} is installed.': 30,
  'The folder "${subfolder}" was not found in ${library}, so it is not mounted. Create it there and restart Audiobookshelf, or change it in External Libraries.': 31,
  '${library} is not installed, so it is not mounted. Install it and restart Audiobookshelf, or disable it in External Libraries.': 32,
  Disabled: 33,
  Enabled: 34,
  Subfolder: 35,
  'When enabled, its storage appears at /mnt/nextexplorer, one folder per location.': 36,
  'When enabled, its storage appears at /mnt/filebrowser.': 37,
  'When enabled, its user files appear at /mnt/nextcloud/data, one folder per account.': 38,
  "Must be inside Nextcloud's data folder, starting with data/, such as data/admin/files/Audiobooks": 39,
  'The folder "${subfolder}" is outside Nextcloud\'s data folder, so it is not mounted. Change it in External Libraries to a folder that starts with data/.': 40,
  'Service Integrations': 41,
  'Automatically provide a dedicated API credential to connected StartOS services. Library scans require administrator access. The package owns this non-root account and key; manage their access here, not in the web app. Changes restart Audiobookshelf.': 42,
  'Enable Service Integrations': 43,
  'The integration API credential is ready': 44,
  'Complete initial setup in the Web UI. Check service logs if the integration credential remains unavailable.': 45,
  'The integration API credential is not working. Check service logs and restart Audiobookshelf.': 46,
  'Shared Volumes': 47,
  'Offline, so not mounted: ${offline}. Available under /mnt/volumes: ${mounted}': 48,
  'Available under /mnt/volumes: ${names}': 49,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
