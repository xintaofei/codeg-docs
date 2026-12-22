// Release metadata shared by the build-time mobile data loader and the
// download components. Since 2.0.0 both apps are built from the codeg
// repository (src-tauri/apps/codeg-mobile) and released there under
// `mobile-v*` tags, beside the desktop's `v*` and the relay's `relay-v*`.

import { REPO } from './release.js'

export const IOS_APP_ID = 6785199071
export const IOS_APP_STORE_URL = `https://apps.apple.com/app/codeg-client/id${IOS_APP_ID}`

export const MOBILE_SOURCE_URL = `https://github.com/${REPO}/tree/main/src-tauri/apps/codeg-mobile`
// `releases/latest` is the desktop's, so link to a list of the mobile ones.
export const ANDROID_RELEASES_URL = `https://github.com/${REPO}/releases?q=mobile-v&expanded=true`

const MOBILE_TAG = /^mobile-v(\d+(?:\.\d+)*)$/

export function pickIosApp(payload) {
  const app = payload?.results?.find((item) => Number(item.trackId) === IOS_APP_ID)
  if (!app?.version) return null

  return {
    version: app.version,
    date: (app.currentVersionReleaseDate || '').slice(0, 10),
    url: IOS_APP_STORE_URL,
  }
}

export function pickAndroidRelease(release) {
  const version = release?.tag_name?.match(MOBILE_TAG)?.[1]
  const apk = release?.assets?.find((asset) => /\.apk$/i.test(asset.name))
  if (!version || !apk?.browser_download_url) return null

  return {
    version,
    date: (release.published_at || '').slice(0, 10),
    url: apk.browser_download_url,
  }
}

const compareVersions = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0)
  }
  return 0
}

// The newest mobile release, found by its tag: listing the repository's
// releases would download every desktop asset's metadata too. A tag whose
// release isn't published yet answers 404, so the one before it is tried.
export async function fetchAndroidRelease(fetchJson) {
  const api = `https://api.github.com/repos/${REPO}`
  const refs = await fetchJson(`${api}/git/matching-refs/tags/mobile-v`)
  const versions = refs
    .map((ref) => ref.ref.replace('refs/tags/', '').match(MOBILE_TAG)?.[1])
    .filter(Boolean)
    .sort(compareVersions)
    .reverse()
  for (const version of versions.slice(0, 2)) {
    try {
      const picked = pickAndroidRelease(
        await fetchJson(`${api}/releases/tags/mobile-v${version}`),
      )
      if (picked) return picked
    } catch {
      // Not published yet: try the previous one.
    }
  }
  return null
}

// Known-good values keep the page useful in offline and rate-limited builds.
// Refresh these when the documentation is updated for a new mobile release.
export const MOBILE_FALLBACK = {
  ios: {
    version: '2.0.0',
    date: '2026-12-21',
    url: IOS_APP_STORE_URL,
  },
  android: {
    version: '2.0.0',
    date: '2026-12-21',
    url: `https://github.com/${REPO}/releases/download/mobile-v2.0.0/codeg-mobile-2.0.0-android.apk`,
  },
}

// Apple's lookup is served from caches that can lag a release by a day or
// more, so never show less than the version known when this was written.
export const newestIos = (live) =>
  live && compareVersions(live.version, MOBILE_FALLBACK.ios.version) >= 0
    ? live
    : MOBILE_FALLBACK.ios
