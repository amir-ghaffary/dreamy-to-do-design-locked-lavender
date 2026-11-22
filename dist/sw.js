const RELEASE = new URL(self.location.href).searchParams.get('v') || 'dev'
const CACHE_NAME = `dreamy-static-${RELEASE}`
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable.png', '/favicon.png']
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).catch(() => undefined).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('dreamy-static-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => { const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put('/index.html',copy));return response }).catch(async () => (await caches.match('/index.html')) || (await caches.match('/'))))
    return
  }
  event.respondWith(caches.match(request).then(cached => {
    const network=fetch(request).then(response=>{if(response.ok&&response.type==='basic')caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));return response})
    return cached || network.catch(()=>Response.error())
  }))
})
