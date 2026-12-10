<p align="center">
  <img src="icon.svg" alt="Audiobookshelf Logo" width="21%">
</p>

# Audiobookshelf on StartOS

> Everything not listed in this document should behave the same as upstream
> Audiobookshelf. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Audiobookshelf](https://github.com/advplyr/audiobookshelf) is a self-hosted audiobook and podcast server. This package builds a patched image with the web client's calls to third-party origins removed, splits its storage across five volumes, mounts StartOS shared volumes granted to it, and can mount another service's files in as a read-only library.

- **Upstream repo:** <https://github.com/advplyr/audiobookshelf>
- **Wrapper repo:** <https://github.com/Start9Labs/audiobookshelf-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Shared Volumes](#shared-volumes)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package builds an image from the official Audiobookshelf image.

| Property      | Value                                                                   |
| ------------- | ----------------------------------------------------------------------- |
| Image         | Built from `Dockerfile`, `FROM ghcr.io/advplyr/audiobookshelf`          |
| Architectures | x86_64, aarch64                                                         |
| Entrypoint    | Upstream `tini`, launching Node with the integration preload            |
| Subcontainer  | `audiobookshelf-sub` — the `primary` daemon, and the one to `attach` to |

Two client patches remove automatic third-party requests: the PWA service worker loads a vendored copy of Workbox instead of a public CDN, and the release check reads a static same-origin file that reports the running version as current. The Cast SDK is gated by a server setting that defaults off, and the upstream image already suppresses server-side binary downloads.

The podcast downloader reports a failed destination directory creation as a failed download and continues processing the queue. This keeps an offline or revoked volume from stopping the server. The build rejects upstream sources that no longer match the patch anchors.

The image upgrades Alpine's `ca-certificates` and `ca-certificates-bundle` at build time. `NODE_OPTIONS=--use-openssl-ca` makes Node use that system trust store instead of its bundled roots.

`assets/integrations.cjs` runs in the application's own Node process, using its existing Sequelize models and connection pool. It preserves upstream module-load order, provisions after token-secret initialization before the listener opens, and handles first-root creation after its transaction commits. It never starts a second database writer. Provisioning failures remove the export and log a diagnostic without preventing the web app from running.

The Reset Admin Password action runs in a short-lived `reset-admin` subcontainer from the same image, with only the config volume mounted.

## Volume and Data Layout

Five volumes, split so that a backup, a media move, or a permissions problem touches one concern at a time.

| Volume       | Mount Point   | Purpose                                                           |
| ------------ | ------------- | ----------------------------------------------------------------- |
| `config`     | `/config`     | The application database (`absdatabase.sqlite`), and `store.json` |
| `metadata`   | `/metadata`   | Cover art, cached metadata, and generated artifacts               |
| `audiobooks` | `/audiobooks` | The writable audiobook library — uploads land here                |
| `podcasts`   | `/podcasts`   | The writable podcast library — subscriptions download here        |
| `public`     | `/public`     | `api-key`, an administrative integration credential while enabled |

When an external library is connected, that service's storage appears as a further mount, read-only: `/mnt/nextexplorer`, `/mnt/filebrowser` or `/mnt/nextcloud/data` (Nextcloud's `data` directory only), or only the subfolder set for it, at its own path below that. Which folder inside it becomes a library is chosen in Audiobookshelf's own settings, not here.

Each StartOS shared volume granted to the service appears at `/mnt/volumes/<volume name>`, read-only or writable as granted. See [Shared Volumes](#shared-volumes).

## File Models

One model holds external-library selections, the `integrationsEnabled` opt-in flag, which defaults to false, and what `main` remembers about shared volumes.

| File                 | Format | Modelled                | Written by                                                      |
| -------------------- | ------ | ----------------------- | --------------------------------------------------------------- |
| `/config/store.json` | JSON   | Yes — `FileHelper.json` | Every init, the External Libraries action, and `main` (volumes) |

`nextexplorer`, `filebrowser` and `nextcloud` each hold the form's setting for that service: `selection` is `disabled` or `enabled`, and while it is `enabled`, `value.subfolder` is a path relative to the service's volume root, or `null` to mount the whole volume — for Nextcloud, its `data` directory. A Nextcloud subfolder must lie under `data/`; one that does not is refused by the action and, if already stored, left unmounted and named by the health check. Init merges the file without overwriting them, so the settings survive updates and restores, and the action writes all three from whatever the form submitted. An update from a release that kept a single `externalLibraries` list enables each listed service with no subfolder. A setting that does not parse is reset to `disabled` rather than honoured.

`sharedVolumeNames` maps each granted shared volume's ID to its last observed name. `sharedVolumeFormerNames` maps volume IDs to former names still referenced by a library folder, including names retained after revocation. `main` updates both at startup. See [Shared Volumes](#shared-volumes).

The setting has reach beyond its own file: `main` reads it to decide which dependency volumes, or folders of them, to mount, and `dependencies.ts` reads it to decide which optional dependencies are enabled. Both hold it in a reactive `const`, so changing the selection or a subfolder restarts the service with the new mounts.

**The application's own database is not a file model.** `absdatabase.sqlite` holds users, libraries, listening progress and settings. The integration preload uses the running application's models for its reserved account/key, not an external database connection. Reset Admin Password edits the database directly only while the service is stopped.

The preload owns `/config/startos-integrations.json`, containing generated account/key IDs and provisioning state. It writes this file atomically before publishing a credential. This generated lifecycle state is not a user configuration model. IDs survive restarts and restores, preventing duplicate users or keys.

Environment selects `PORT`, `CONFIG_PATH`, `METADATA_PATH` and the preload's `STARTOS_INTEGRATIONS_ENABLED`, `STARTOS_INTEGRATION_STATE_PATH`, `STARTOS_PUBLIC_API_KEY_PATH` and generated, unexported `STARTOS_INTEGRATION_PASSWORD`. The preload removes the password from the process environment after loading it.

## Dependencies

All three are optional and none is required to run: they appear only when enabled in [External Libraries](#actions).

| Dependency          | Id             | Version range               | Kind     | Volume mounted | Mount                                              |
| ------------------- | -------------- | --------------------------- | -------- | -------------- | -------------------------------------------------- |
| NextExplorer        | `nextexplorer` | `>=2.2.7:0`                 | `exists` | `data`         | `/mnt/nextexplorer`, read-only                     |
| FileBrowser Quantum | `filebrowser`  | `>=#quantum:2.0.2-stable:3` | `exists` | `data`         | `/mnt/filebrowser`, read-only                      |
| Nextcloud           | `nextcloud`    | `>=33.0.6:1`                | `exists` | `nextcloud`    | `data` subpath at `/mnt/nextcloud/data`, read-only |

Each is declared only while it is enabled, and none has health checks. Only the volume is needed, so none of them has to be running for Audiobookshelf to start and read it. NextExplorer's volume root holds one directory per location, so its media sits under `/mnt/nextexplorer/<location>/`. Nextcloud's volume is its whole web root, including `config/config.php` with its database password and instance secret, so only its `data` directory is mounted; each account's files sit under `/mnt/nextcloud/data/<username>/files/`.

A subfolder set for a service in [External Libraries](#actions) is mounted in place of the whole volume, at the path it has in that volume: subfolder `data/admin/files/Books` appears at `/mnt/nextcloud/data/admin/files/Books`, and the directories above it are empty. A library folder in Audiobookshelf therefore keeps its path whether or not a subfolder is set. It is given relative to the volume root: `<location>/…` for NextExplorer, `data/<username>/files/…` for Nextcloud.

The mounts are `readonly: true`: Audiobookshelf cannot upload or download podcasts into them.

## Shared Volumes

The manifest declares `sharedVolumes: true`, which requires StartOS 0.4.3. A shared volume is storage the user creates in StartOS, on the server's own disk, an attached drive or a network share, and grants to services read-only or read/write. Granting one is the only switch: nothing in this package's actions selects volumes.

- **Mount path:** `/mnt/volumes/<volume name>` in `audiobookshelf-sub`. Every package mounts a volume at the same path, so a folder Shelfarr or a download client writes into `/mnt/volumes/Audiobooks/…` is at that same path here.
- **Access:** as granted. **A read/write grant lets Audiobookshelf change the files:** uploads and podcast downloads into a library on the volume, saving covers and `metadata.json` beside items when those server settings are on, embedding metadata into audio files when an admin runs the tool, and deleting an item's files when a user chooses to delete it from the file system. A read-only grant makes all of those fail.
- **Restarts:** `main` reads the grants reactively, so granting, revoking, renaming a volume or changing its access restarts the service.
- **Offline volumes:** each mount is tried with `tryMountSharedVolume`. A volume that is offline at start is left as an empty, unreadable placeholder, Audiobookshelf starts anyway, and the Shared Volumes health check names it. Audiobookshelf marks that volume's items missing on its next scan and finds them again once the volume is back and the service restarted.
- **Renames keep the old path.** Audiobookshelf stores each library folder's absolute path, cannot change an existing folder's path, and removing a folder deletes its items together with their listening progress and playlist entries. A renamed volume is mounted under its new name **and** under each former name still used by a library folder in `absdatabase.sqlite`. `main` reads the folder paths read-only and retains remembered names if the read fails. A current grant takes precedence over a former name.
- **Revocation blocks writes at the saved path.** If a library still points into a revoked volume, its mount path is replaced by a read-only placeholder file. Uploads must fail rather than land in disposable container storage. Granting the same volume again restores paths that have not been reassigned to a different grant.
- **Not in backups.** A StartOS backup of this service does not include shared volumes; they are backed up as volumes of their own. A restored volume is a new copy with a new id and no grants: grant it again, and give it its old name if libraries point at it.

## Network Access and Interfaces

One interface serves the web app and the API used by mobile apps and dependent services. When Service Integrations is enabled, dependents can mount `public` read-only and consume `api-key`; neither the config volume nor root credentials are exported.

| Interface | Id   | Type | Port | Description                              |
| --------- | ---- | ---- | ---- | ---------------------------------------- |
| Web UI    | `ui` | ui   | 80   | The Audiobookshelf web interface and API |

The port is bound on the `ui-multi` MultiHost and is not masked.

## Installation and First-Run Flow

The service starts immediately and root-account creation happens inside the application on first visit, exactly as upstream. Service Integrations defaults off; enabling it provisions the dedicated credential automatically once the root account exists, without changing that account's password or sessions. Enabling it before first setup works without an additional restart after root creation.

The one thing worth knowing is that this state is visible from outside the app. A dedicated health check reports `loading` with "Open the Web UI to create your admin account" until the root account exists, so a freshly installed server that looks unhealthy is usually just waiting for that first visit. See [Health Checks](#health-checks).

Connecting an external library, if wanted, comes later and in this order: install the other service, put the media in it, then run the action — the mount only appears on the restart the action triggers.

## Actions

Three actions, all user-facing.

### External Libraries

Mounts NextExplorer's, FileBrowser Quantum's or Nextcloud's storage, or one subfolder of it, into Audiobookshelf, read-only. Run it after installing the other service and moving media into it.

- **What it changes:** the `nextexplorer`, `filebrowser` and `nextcloud` settings in `store.json`, and through them the package's mount set and dependency set.
- **Input:** one setting per service, Disabled by default; Enabled reveals an optional subfolder. A subfolder must be a relative path with no `..` segment; an empty one mounts the whole volume.
- **Validation:** a Nextcloud subfolder outside `data/` is refused. Before saving, each enabled service's subfolder is mounted in a throwaway subcontainer. If that fails, because the folder does not exist or the service is not installed, the action fails with a message naming the folder and saves nothing.
- **Cost:** seconds, then a restart — the mounts can only change when the container is recreated.
- **Repeat safety:** safe to re-run; the form is pre-filled with the current settings and saved as a whole, so setting a service to Disabled removes its mount and clearing a subfolder mounts the whole volume again.
- **What happens next:** the storage appears at a fixed path inside the container, and a subfolder at its own path below it. Nothing becomes a library until you point one at a folder under it in Audiobookshelf's own settings — this action connects storage, it does not create libraries.

### Service Integrations

Opt in to automatic API credentials for connected StartOS services, such as Shelfarr. The form and cross-service tasks use `integrationsEnabled`. Saving restarts Audiobookshelf; disabling also immediately clears the published credential.

- **Identity and scope:** a reserved `startos-integrations-<uuid>` non-root admin account, with one API key named `StartOS Service Integrations`. Upstream requires the admin role for scans. Download, update, delete, upload and e-reader permission flags are disabled, but this is **not a scan-only security boundary**: the admin role still permits user/key management. All libraries are accessible. Every consumer of this shared key receives that administrative access.
- **Ownership:** the package owns this account's role, permissions, active state and keys, reapplying them at startup. Manage access with this action, not the web app; do not reuse this account for other purposes. Human users and keys remain untouched.
- **Credential:** the upstream API-key model signs a non-expiring, revocable API key. The preload atomically publishes it at `/public/api-key` and preserves the token on unchanged restarts. It never exports root credentials, signing secrets, a legacy user token or the integration account's random password.
- **Disable:** before the next listener opens, the preload disables the integration account and deletes all its API keys. Re-enabling creates a replacement key; old exported tokens remain invalid. While stopped, no API is available, and revocation runs before the next start accepts requests.
- **Recovery:** a deleted/revoked managed key is replaced on restart; a changed signing secret regenerates the export. Consumers must watch the file reactively. A malformed private state file or provisioning error removes the export and appears in logs rather than silently granting a human account's access.

### Reset Admin Password

Generates a new random password for the root admin account. Run it when locked out of the web interface; ordinary password changes belong in the app.

- **What it changes:** the root account's password hash in `absdatabase.sqlite`, and it clears that account's sessions, so existing logins are signed out. It also clears the account's active and locked flags.
- **Availability:** only while the service is stopped, because it writes the database the application would otherwise have open.
- **Repeat safety:** safe to re-run; each run generates a fresh password and invalidates the previous one.
- **Outputs:** the username and the new password, the password masked and copyable. It is not recoverable afterwards.
- **Guard:** it fails with a clear message rather than doing anything if no root account exists yet — that is, if the web UI has never been opened.

## Tasks

None. This package raises no tasks, so the service is never held on a prompt and its ordinary controls are always available.

## Health Checks

Two checks, and the second exists to make a normal state legible rather than to detect a fault. A third appears only when an enabled external library cannot be mounted, an integration check appears while Service Integrations is enabled, and a shared-volume check while any volume is granted.

| Check                | Displayed              | Method                                                   | Grace Period |
| -------------------- | ---------------------- | -------------------------------------------------------- | ------------ |
| `primary`            | "Web Interface"        | HTTP `GET /healthcheck` on the UI port                   | SDK default  |
| `initial-setup`      | "Initial Setup"        | The application's `/status`, read for `isInit`           | —            |
| `external-libraries` | "External Libraries"   | Each enabled service test-mounted, before the daemon     | 0            |
| `integrations`       | "Service Integrations" | Authenticate `GET /api/libraries` using the exported key | SDK default  |
| `shared-volumes`     | "Shared Volumes"       | Each granted volume's mount outcome, before the daemon   | 0            |

**`primary` failing** means the server is not answering — read the service logs for a database or startup error.

**`initial-setup` reports `loading`, not a failure, until the root account is created**, and succeeds permanently once it exists. It reports `starting` while the server has not answered yet, which is expected during startup. A user asking why a fresh install shows an incomplete check has usually not opened the web UI yet.

**`external-libraries` is present only when it fails.** At each start, `main` test-mounts every enabled service, its subfolder if one is set, in a throwaway subcontainer. One that fails is left out of the mount set and named by the check: as not installed when even its whole volume will not mount, which also covers a volume that is missing, and otherwise as a subfolder not found, typically one renamed or deleted in that service after it was set. A stored Nextcloud subfolder outside `data/` is never mounted and is named as such. Audiobookshelf itself starts normally, without that mount. The log lines before the check carry the mount error. Installing the service or creating the folder and then restarting, or changing its setting in External Libraries, removes the check.

**`shared-volumes` is present while any volume is granted.** It lists the paths that mounted and fails if any attempt did not mount. When a volume mounts under its current name, successful former names appear in brackets after it. A failure leaves Audiobookshelf running; restart if the check still reports a failure after the volume is back.

**`integrations`** reports loading until the root account and credential exist, success when the exported key authenticates, or failure if the API rejects it. Complete first setup or inspect logs and restart after a provisioning failure.

## Backups and Restore

All five volumes are copied. Only files matching Audiobookshelf's generated image-cache, log, and HLS playback filenames are excluded from `metadata`; the directories themselves are backed up. There is no dump step. **The media is in the backup**, so the backup grows with the audiobook and podcast collections.

- **Included:** the database with users, libraries and listening progress; cover art and item metadata; Audiobookshelf's own backups stored on these volumes; original audio saved under `metadata/cache/items/` before embedding metadata; and every file in the two writable libraries.
- **Not included:** anything in a connected external library. That storage belongs to NextExplorer, FileBrowser Quantum or Nextcloud and is covered by that service's own backup, not this one's. Nor anything on a shared volume, which StartOS backs up as a volume of its own.
- **Restore:** complete, including accounts and progress. If an external library was connected, that dependency must be installed for the service to start with its mount.

## Limitations and Differences

1. **External libraries are read-only, structurally.** The mount itself is read-only, so podcast downloads and uploads cannot be directed there. Use `/audiobooks`, `/podcasts` or a shared volume with read/write access. With a subfolder set, the directories above it, `/mnt/<service>` included, are not the mount but empty directories in the container's own filesystem: writable, and discarded at every restart, so a library pointed at one loses what Audiobookshelf saves into it.
2. **Connecting or disconnecting an external library restarts the service**, because a container's mounts are fixed for its lifetime. So does changing a subfolder.
3. **One subfolder per service.** With a subfolder set, nothing else of that service's storage is reachable, so media split across folders, such as several Nextcloud accounts, needs their common parent or the whole volume.
4. **The client's update check always reports "up to date."** It is redirected to a static same-origin file, since updates arrive through the StartOS registry rather than from upstream's releases.
5. **The service worker's Workbox runtime is served from your server**, not from a public CDN.
6. **Media is included in every backup**, with no way to exclude it.
7. **No riscv64 build.** x86_64 and aarch64 only.
8. **A renamed shared volume keeps its old path.** Libraries go on showing the old name, and giving that old name to a different volume while a library uses it hands the path to that volume. To move a library to the new name, add the new folder and remove the old one in Audiobookshelf, which rescans its items as new ones and loses their progress.
9. **Shared volumes require StartOS 0.4.3** or later.

---

## Quick Reference for AI Consumers

```yaml
package_id: audiobookshelf
image: ./Dockerfile # FROM ghcr.io/advplyr/audiobookshelf, patched
architectures:
  - x86_64
  - aarch64
subcontainers:
  - audiobookshelf-sub # the running daemon
  - reset-admin # temporary; the Reset Admin Password action
volumes:
  config: /config
  metadata: /metadata
  audiobooks: /audiobooks
  podcasts: /podcasts
  public: /public # read-only consumers use api-key when integrations are enabled
shared_volumes: /mnt/volumes/<volume name> # as granted; renamed volumes also stay at their old name while a library folder uses it
file_models:
  - /config/store.json
startos_managed_env_vars:
  - PORT
  - CONFIG_PATH
  - METADATA_PATH
  - STARTOS_INTEGRATIONS_ENABLED
  - STARTOS_INTEGRATION_STATE_PATH
  - STARTOS_PUBLIC_API_KEY_PATH
  - STARTOS_INTEGRATION_PASSWORD
dependencies: # optional, kind "exists"; whole volume or one subfolder, mounted read-only when enabled
  - nextexplorer # >=2.2.7:0; /mnt/nextexplorer
  - filebrowser # >=#quantum:2.0.2-stable:3; /mnt/filebrowser
  - nextcloud # >=33.0.6:1; data subpath at /mnt/nextcloud/data
interfaces:
  ui: { type: ui, port: 80 }
actions:
  - external-libraries
  - reset-admin-password # only-stopped
  - service-integrations
tasks: []
health_checks:
  - primary # displayed "Web Interface"
  - initial-setup # displayed "Initial Setup"; loading until the root account exists
  - external-libraries # displayed "External Libraries"; present only when an enabled library could not be mounted
  - integrations # displayed "Service Integrations"; present while enabled
  - shared-volumes # displayed "Shared Volumes"; present while a volume is granted
```
