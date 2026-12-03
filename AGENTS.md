# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Keep the external-library mounts `readonly: true` and the dependencies `kind: 'exists'`.** The flag is what makes "Audiobookshelf cannot modify your files" true, and a stopped provider must not stop the audiobook server.
- **Don't rewrite library folder paths when a shared volume is renamed.** Audiobookshelf cannot repath a folder, and replacing one deletes its items' progress; `formerVolumeNames` keeps the old name mounted instead. Never change `sharedVolumePath`: other packages mount each volume at the same path.
- **Adding an external library means editing these in step:** its key in the shape in `startos/fileModels/store.json.ts`, its union in `startos/actions/externalLibraries.ts`, its entry in `libraryTitles` and its branch of `mountLibrary` in `startos/utils.ts`, and the dependency in `startos/dependencies.ts` (its description lives in `startos/manifest/i18n.ts`). `tsc` flags every one of these but the dependency.
- **Don't add a second writer to `absdatabase.sqlite`.** `libraryFoldersScript` opens it `OPEN_READONLY` and must stay that way. The database is the application's; `reset-admin-password` is `only-stopped` because it writes the database the running app holds open.
