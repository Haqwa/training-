// يخلي التطبيق يشتغل بدون نت بعد أول فتحة. غيّر الرقم إذا انعاد تجهيز ملفات data.
const NAME = 'haqwa-1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('haqwa-') && key !== NAME) await caches.delete(key)
  await clients.claim()
})()))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !font)) return
  const fixed = font || /\.(bin|jpg|webp|png)$|three\.min\.js$/.test(url.pathname)
  e.respondWith((async () => {
    const cache = await caches.open(NAME)
    const kept = () => cache.match(e.request, { ignoreSearch: !font })
    if (fixed) { const hit = await kept(); if (hit) return hit }
    try {
      const fresh = await fetch(e.request)
      if (fresh.ok || fresh.type === 'opaque') e.waitUntil(cache.put(e.request, fresh.clone()).catch(() => {}))
      return fresh
    } catch (error) {
      const hit = await kept()
      if (hit) return hit
      throw error
    }
  })())
})
