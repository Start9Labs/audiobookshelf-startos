# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep the external-library mounts `readonly: true` and the dependencies `kind: 'exists'`.** The flag is what makes "Audiobookshelf cannot modify your files" true, and a stopped provider must not stop the audiobook server.
- **Don't rewrite library folder paths when a shared volume is renamed.** Audiobookshelf cannot repath a folder, and replacing one deletes its items' progress; `formerVolumeNames` keeps the old name mounted instead. Never change `sharedVolumePath`: other packages mount each volume at the same path.
- **Adding an external library means editing these in step:** its key in the shape in `startos/fileModels/store.json.ts`, its union in `startos/actions/externalLibraries.ts`, its entry in `libraryTitles` and its branch of `mountLibrary` in `startos/utils.ts`, and the dependency in `startos/dependencies.ts` (its description lives in `startos/manifest/i18n.ts`). `tsc` flags every one of these but the dependency.
- **Don't add a second writer to `absdatabase.sqlite`.** `libraryFoldersScript` opens it `OPEN_READONLY` and must stay that way. The database is the application's; `reset-admin-password` is `only-stopped` because it writes the database the running app holds open.
