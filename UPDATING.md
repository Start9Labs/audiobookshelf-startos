# Updating the upstream version

This package wraps [Audiobookshelf](https://github.com/advplyr/audiobookshelf). It builds a patched image from the official `ghcr.io/advplyr/audiobookshelf` image (see [`Dockerfile`](Dockerfile) and [Image and Container Runtime](README.md#image-and-container-runtime)).

## Determining the upstream version

Fetch the latest release tag:

```sh
gh release view -R advplyr/audiobookshelf --json tagName -q .tagName
```

The current pin lives in [`Dockerfile`](Dockerfile) at the `FROM ghcr.io/advplyr/audiobookshelf:<version>` line (the manifest sets `images.audiobookshelf.source` to `dockerBuild`, so there is no `dockerTag` to bump).

## Applying the bump

1. Bump the `FROM ghcr.io/advplyr/audiobookshelf:<new version>` tag in [`Dockerfile`](Dockerfile) (drop the leading `v` from the release tag).
   The Dockerfile patches check their anchors before rewriting the client and server.
   Re-verify them on every bump rather than relaxing a failed assertion.
2. If the database schema, password hashing (`server/auth/LocalAuthStrategy.js`), or the `users` table changed upstream, re-verify the **Reset Admin Password** action against the new image.
3. Re-verify `assets/integrations.cjs` against the compiled modules under `/app/dist-server/server`: `TokenManager.initTokenSecret` must run after database initialization and before the listener opens; first-root creation must trigger the user hook after transaction commit. Confirm the user/API-key model fields, signing helper and scan authorization. Exercise first setup, enabling on an existing install, unchanged restarts, disable/re-enable revocation and root-password preservation.
4. Verify that an episode download to a revoked or offline shared volume fails without exiting Audiobookshelf or blocking a subsequent download to `/podcasts`. Remove the `PodcastManager` patch when upstream handles destination creation errors through the failed-download cleanup.

## If a client patch assertion fails

A failed `grep`/`test` in the `Dockerfile` `RUN` steps means upstream changed something a patch depends on. Pull the new image, re-find the anchors, then update the `Dockerfile`:

```sh
ver=<new version>
# GitHub update-check URL (Patch 2) — should still be this literal string:
docker run --rm --entrypoint sh ghcr.io/advplyr/audiobookshelf:$ver -c \
  'grep -rho "https://api.github.com/repos/advplyr/audiobookshelf/releases" /app/client/dist/_nuxt/ | sort -u'

# Service-worker Workbox URL + config (Patch 1) — confirms the jsDelivr URL and
# the workbox-cdn version to vendor (the `npm pack workbox-cdn@<ver>` in the build stage):
docker run --rm --entrypoint sh ghcr.io/advplyr/audiobookshelf:$ver -c \
  'grep -oE "workboxURL.:.[^\"]*|.config.:\{[^}]*\}" /app/client/dist/sw.js'

# Base path (the patched URLs assume /audiobookshelf):
docker run --rm --entrypoint sh ghcr.io/advplyr/audiobookshelf:$ver -c \
  'grep -n "ROUTER_BASE_PATH" /app/index.js'
```

Update the matching `sed`/`grep` patterns (and `workbox-cdn@<version>` in the build stage if upstream bumped Workbox) so the assertions pass again.
