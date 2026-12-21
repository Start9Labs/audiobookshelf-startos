# Audiobookshelf

## Documentation

- [Audiobookshelf documentation](https://audiobookshelf.org/docs) — the official guide to libraries, podcasts, users, settings, and walkthroughs for organizing audiobooks and podcasts.

## What you get on StartOS

A self-hosted audiobook and podcast server with one web interface. The same interface serves the web app and the API used by the Audiobookshelf mobile apps. Your library, listening progress, users, and settings all live on your server.

Audiobookshelf manages two writable libraries for you: **audiobooks** and **podcasts**. Podcasts you subscribe to download into the podcasts library, and files you upload through the web app land in the audiobooks library. Your media can also live on a StartOS **shared volume**, such as an external drive or the volume Shelfarr or a download client writes to. If you already keep a media collection in **NextExplorer**, **FileBrowser Quantum** or **Nextcloud**, you can connect it as a read-only **external library** that Audiobookshelf scans and plays but never changes.

## Getting set up

1. Open the **Web UI** from the Dashboard. On first launch Audiobookshelf asks you to create the **root admin account** — choose a username and a strong password. This is the only account that can never be deleted, so save the credentials.
2. Create your first **library**. For audiobooks you upload or files Audiobookshelf manages, point the library at `/audiobooks`. For podcasts, point it at `/podcasts`.
3. Add content: upload audiobooks directly in the web app, or open a podcast library and search for and subscribe to shows — episodes download automatically.
4. Install the Audiobookshelf app on your phone (Android or iOS) and sign in using your server's address and the account from step 1.

### Shared volumes (optional)

Shared volumes need StartOS 0.4.3 or later.

1. In StartOS, create a shared volume, or pick one you already have, and give Audiobookshelf access to it. Choose **read-only** if Audiobookshelf should only scan and play the files, or **read/write** if it should also save into them. Audiobookshelf restarts.
2. The volume appears inside Audiobookshelf at `/mnt/volumes/<volume name>`. Other services see it at the same path, so a folder Shelfarr downloads into is the folder you add here.
3. In Audiobookshelf, add a library (or edit one). In the folder browser, pick `/mnt/volumes/<volume name>` or a folder inside it, not the parent `/mnt/volumes`.

With **read/write** access Audiobookshelf can change the files on the volume: podcast downloads and uploads into a library there land on the volume, it saves covers and metadata files beside your books if you turn that on in its settings, and choosing to delete a book from the file system deletes its files. With **read-only** access it can only read them.

If you rename the volume in StartOS, your libraries keep working at the old path: Audiobookshelf goes on seeing the volume under its old name as well, for as long as a library uses it. If you later give that old name to a different volume, that volume takes over the old path.

If the volume is offline when Audiobookshelf starts, such as an unplugged drive, Audiobookshelf still starts and its **Shared Volumes** health check names the volume. Reconnect it and restart Audiobookshelf if the check still reports it unavailable. Revoking access leaves the library configured but its files unavailable. Uploads to the old path fail unless you grant a volume at that path again. Podcast downloads to an unavailable folder fail without interrupting downloads to other libraries.

### External libraries (optional)

If your audiobooks or podcasts already live in NextExplorer, FileBrowser Quantum or Nextcloud, you can add them as read-only external libraries:

1. Install NextExplorer (recommended), FileBrowser Quantum and/or Nextcloud first, and move your media into them.
2. Run the **External Libraries** action and set each service that holds your media to **Enabled**. To let Audiobookshelf see only the folder that holds your media, rather than all of that service's storage, also enter that folder as its **Subfolder**. For Nextcloud, Audiobookshelf only ever sees its user files, never its configuration; a subfolder limits it to one account's folder:
   - **NextExplorer** — start with the location, e.g. `Files/Audiobooks`.
   - **FileBrowser Quantum** — e.g. `Audiobooks`.
   - **Nextcloud** — start with `data/`, then the account name and `files/`, e.g. `data/admin/files/Audiobooks`. A subfolder outside `data/` is refused.
3. Audiobookshelf restarts with that storage mounted read-only, at a fixed location inside Audiobookshelf — `/mnt/nextexplorer` for NextExplorer, `/mnt/filebrowser` for FileBrowser Quantum, `/mnt/nextcloud/data` for Nextcloud. With a subfolder, only that folder appears, at the same path it has in the service, e.g. `/mnt/nextcloud/data/admin/files/Audiobooks`.
4. In Audiobookshelf, add a library (or edit an existing one) and use its **folder browser** to drill into the specific folder that holds that library's media. The paths are the same with or without a subfolder; with one, choose that folder or a folder inside it:
   - **NextExplorer** — each location is a folder, so start with the location name, e.g. `/mnt/nextexplorer/Files/Audiobooks`.
   - **FileBrowser Quantum** — your files are at the top level, e.g. `/mnt/filebrowser/Audiobooks`.
   - **Nextcloud** — Nextcloud is multi-user, so under `/mnt/nextcloud/data` you will see one folder per Nextcloud account. Open the account that owns the media, e.g. `/mnt/nextcloud/data/<username>/files/Audiobooks`. Add more than one as separate libraries if your media is split across accounts.

The StartOS action decides what Audiobookshelf can see; you pick which folders become libraries in Audiobookshelf's own library settings. External libraries are read-only, so use them for collections you only scan and play. Anything Audiobookshelf needs to write — uploads and podcast downloads — must use the writable `/audiobooks` and `/podcasts` libraries, or a shared volume with read/write access.

If an enabled service is not installed, or its subfolder is later renamed or deleted, Audiobookshelf still starts, without that library, and its **External Libraries** health check says which one and why. Install the service or create the folder again and restart Audiobookshelf, or change its setting in the action.

> [!NOTE]
> Reading Nextcloud files directly has limits: media kept in **Group Folders** or **External Storage** is not under `data/<username>/files/`, and if Nextcloud's **server-side encryption** is enabled the files on disk are encrypted and Audiobookshelf cannot read them. For those cases, use NextExplorer instead, or copy the media into Audiobookshelf's own `/audiobooks` and `/podcasts` libraries.

### Service integrations (optional)

Services such as Shelfarr can connect without copying an API token. Complete Audiobookshelf’s initial setup, then enable **Service Integrations** when prompted by the connecting service, or through Audiobookshelf’s StartOS actions.

This creates a dedicated non-root administrator account and shares its API key with connected services. Audiobookshelf requires administrator access for library scans; this is not a scan-only credential. Only enable it for services you trust with administrative API access. Your root account and its password are never shared or changed.

The account named `startos-integrations-…` and its key are package-managed: use **Service Integrations**, not the web app, to control them. Disabling removes the shared credential and revokes its keys on restart. Re-enabling creates a replacement; connected services pick it up automatically. The **Service Integrations** health check confirms when the credential works.

## Using Audiobookshelf

### Web interface

The first screen is the account-creation prompt on a fresh install, and the login screen afterward. From there you manage libraries, users, metadata, and server settings — see the upstream documentation for the full feature set.

### Actions

- **External Libraries** — connect NextExplorer, FileBrowser Quantum or Nextcloud, or one folder of each, as read-only libraries that Audiobookshelf scans and plays. Audiobookshelf never writes to them, so podcast downloads and uploads go to its own libraries or a shared volume with read/write access.
- **Service Integrations** — enable or revoke automatically managed administrative API access for connected StartOS services. Saving restarts Audiobookshelf.
- **Reset Admin Password** — if you are locked out of the root admin account, stop the service and run this action. It generates a new random password, shows it to you, and signs that account out everywhere, so anyone still logged in has to sign in again with the new password. Day-to-day password changes are done in the web app under your account settings.

### Backups

StartOS backs up your database, settings, cover art, and the **audiobooks** and **podcasts** libraries. It keeps the original audio copies Audiobookshelf saves when you choose to back up audio before embedding metadata. Cached images, log history, and temporary streaming files are not included. Large libraries take more time and storage to back up.

Media you keep in **NextExplorer**, **FileBrowser Quantum** or **Nextcloud** is backed up by that service, not by Audiobookshelf. **A backup of Audiobookshelf does not include shared volumes**; back those up in StartOS as volumes of their own. A restored shared volume is a new copy: give Audiobookshelf access to it again, with the same name if your libraries point at it.

## Limitations

- External libraries (`/mnt/nextexplorer`, `/mnt/filebrowser`, `/mnt/nextcloud/data`) are read-only. Audiobookshelf can scan and play them but cannot download podcasts into them or accept uploads there — those go to its own `/audiobooks` and `/podcasts` libraries, or a shared volume with read/write access.
- After you rename a shared volume, libraries on it go on showing the old name. Moving a library to the new name means removing its old folder in Audiobookshelf, which loses the listening progress of the books in it.
- Each service can be limited to one subfolder. Media spread over several folders, such as several Nextcloud accounts, needs their common parent folder or the whole storage.
- With a subfolder set, the folders above it, `/mnt/<service>` included, are empty placeholders rather than part of the service's storage. Point libraries at the subfolder or a folder inside it: anything saved into a placeholder is lost when Audiobookshelf restarts.
