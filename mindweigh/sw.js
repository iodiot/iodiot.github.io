// Keeps the app working offline. Pages come from the network when possible, so updates show up
// right away, and every page that loads also refreshes the offline copy. Scripts, styles and icons
// are served from the cache once fetched.
// Other sites on the same address have caches of their own, so ours are told by the name
const PREFIX = 'mindweigh-'
const CACHE = `${PREFIX}v4`
const STATIC = [
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './page.css',
  './support/',
  './privacy/',
]

// Caches index.html together with the scripts and styles it points to,
// and drops the files of older builds
async function cachePage(response) {
  const cache = await caches.open(CACHE)
  const html = await response.clone().text()
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(
    (match) => new URL(match[1], self.registration.scope).href,
  )
  await cache.addAll(assets)
  await cache.put('./index.html', response)

  for (const request of await cache.keys()) {
    if (request.url.includes('/assets/') && !assets.includes(request.url)) {
      await cache.delete(request)
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(STATIC))
      .then(() => fetch('./index.html', { cache: 'no-store' }))
      .then(cachePage),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Support and the privacy policy are beside the app; stored as the app's page it would replace it offline
    const { origin, pathname } = new URL(request.url)
    const isApp = [self.registration.scope, `${self.registration.scope}index.html`].includes(
      origin + pathname,
    )
    const beside = ['support/', 'privacy/'].find(
      (page) => origin + pathname === self.registration.scope + page,
    )
    const saved = () => caches.match(beside ? `./${beside}` : './index.html')
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok && isApp) event.waitUntil(cachePage(response.clone()))
          // The server has a bad day: the saved copy is better than its error page
          if (response.status >= 500) return (await saved()) ?? response
          return response
        })
        .catch(saved),
    )
    return
  }

  // ignoreVary: Vite's server answers with "Vary: Origin", and module scripts are requested
  // with an Origin header that the cached copy doesn't have
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (cached) =>
        cached ??
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        }),
    ),
  )
})
