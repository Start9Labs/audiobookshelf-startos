# syntax=docker/dockerfile:1
#
# Patched Audiobookshelf image for StartOS.
#
# advplyr's prebuilt React client checks for updates by fetching
# api.github.com/repos/advplyr/.../releases from the user's browser. StartOS is
# a sovereign-computing platform, so we serve a static "you are on the latest
# release" payload same-origin instead.
#
# (The Google Cast SDK from www.gstatic.com is gated by the chromecastEnabled
#  server setting which defaults to off, so it needs no patch. The client's
#  service worker imports nothing. The server-side ffmpeg/nusqlite3 binary
#  download is already suppressed by the upstream image's SOURCE=docker env.)
#
# Patch anchors must match the upstream image. Re-verify per UPDATING.md.

FROM ghcr.io/advplyr/audiobookshelf:3.0.0

# The base image's CA store is only as current as its last release.
RUN apk add --no-cache --upgrade ca-certificates ca-certificates-bundle
# Node otherwise trusts its compiled-in roots instead of the system store.
ENV NODE_OPTIONS=--use-openssl-ca

# Neutralize the client-side GitHub update check. The fetcher already falls back
# to [] on error and needs a release matching the current version, so a single
# current-version entry yields hasUpdate:false with no banner and no console error.
# The server rewrites the client's base-path placeholder to ROUTER_BASE_PATH at
# startup, so the patched URL carries the placeholder.
RUN set -eux; \
    client=/app/client-react; \
    placeholder=/__ABS_BASE_PATH__; \
    grep -q "BASE_PATH_PLACEHOLDER = '$placeholder'" "$client/scripts/rewriteBuildBasePath.mjs"; \
    version="$(node -p "require('/app/package.json').version")"; \
    printf '[{"tag_name":"v%s","name":"v%s","published_at":"1970-01-01T00:00:00.000Z","body":""}]' "$version" "$version" \
      > "$client/public/no-update.json"; \
    files="$(grep -rlF 'https://api.github.com/repos/advplyr/audiobookshelf/releases' "$client/.next")"; \
    test -n "$files"; \
    echo "$files" | grep -q '^/app/client-react/\.next/static/'; \
    echo "$files" | xargs sed -i 's#https://api\.github\.com/repos/advplyr/audiobookshelf/releases#'"$placeholder"'/no-update.json#g'; \
    ! grep -rqF 'api.github.com/repos/advplyr/audiobookshelf/releases' "$client/.next"; \
    test ! -e "$client/.next/abs-base-path-snapshot"

# A failed podcast destination must not stop the server or its download queue.
RUN node <<'JS'
const { readFileSync, writeFileSync } = require('node:fs')
const manager = '/app/dist-server/server/managers/PodcastManager.js'
let source = readFileSync(manager, 'utf8')

function replace(anchor, replacement) {
  if (source.split(anchor).length !== 2) {
    throw new Error(`Expected one PodcastManager patch anchor: ${anchor}`)
  }
  source = source.replace(anchor, () => replacement)
}

replace(
  'if (!(await fs.pathExists(this.currentDownload.libraryItem.path))) {',
  `let destinationReady = true;
        if (!(await fs.pathExists(this.currentDownload.libraryItem.path))) {`,
)
replace(
  'await fs.mkdir(this.currentDownload.libraryItem.path)',
  `destinationReady = await fs.mkdir(this.currentDownload.libraryItem.path).then(
                () => true,
                (error) => {
                    Logger.error('[PodcastManager] Could not create podcast download directory', error);
                    return false;
                },
            )`,
)
replace(
  'const ffmpegDownloadResponse = await ffmpegHelpers.downloadPodcastEpisode(',
  'const ffmpegDownloadResponse = destinationReady && await ffmpegHelpers.downloadPodcastEpisode(',
)
replace(
  'if (!success && !ffmpegDownloadResponse?.isRequestError) {',
  'if (destinationReady && !success && !ffmpegDownloadResponse?.isRequestError) {',
)
writeFileSync(manager, source)
JS
