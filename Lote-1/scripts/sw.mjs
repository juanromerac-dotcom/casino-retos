import { readdirSync, writeFileSync } from 'node:fs'
const assets = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== 'sw.js')
  .map((x) => './' + (x.parentPath + '/' + x.name).slice(5))
writeFileSync(
  'dist/sw.js',
  `
const KEY='retos-'+self.registration.scope+'-', CACHE=KEY+'${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(${JSON.stringify(assets)}))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(KEY)&&id!==CACHE)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.pathname.endsWith('/api'))return
 const target=e.request.mode==='navigate'?'./index.html':e.request
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(target)||fetch(e.request)))
})`,
)
