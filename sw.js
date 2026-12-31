const root=new URL('./',self.location.href)
const cacheID='jatektar:'+root.pathname+':4.9.0'
const files=['index.html','manifest.webmanifest','apple.png','icon.png'].map(x=>new URL(x,root).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheID).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith('jatektar:'+root.pathname+':')&&id!==cacheID)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 let url=new URL(e.request.url)
 url.search=url.hash=''
 let key=url.href===root.href?files[0]:url.href
 if(!files.includes(key))return
 e.respondWith((async()=>{
  let cache=await caches.open(cacheID)
  try{
   let res=await fetch(e.request)
   if(res.ok){try{await cache.put(key,res.clone())}catch{};return res}
   return (await cache.match(key))||res
  }catch{return (await cache.match(key))||Response.error()}
 })())
})
