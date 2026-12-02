const CACHE='aozora-horse-v113-20261202-icons';
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const scopeURL=new URL(self.registration.scope);
async function store(){const cache=await caches.open(CACHE);await cache.addAll(ASSETS);}
self.addEventListener('install',event=>{event.waitUntil((async()=>{await store();await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(x=>x.startsWith('aozora-horse-v')&&x!==CACHE).map(x=>caches.delete(x)));await self.clients.claim();})());});
self.addEventListener('message',event=>{if(event.data?.type!=='CACHE_APP')return;event.waitUntil((async()=>{try{await store();event.source?.postMessage({type:'OFFLINE_CACHE_READY'});}catch(err){event.source?.postMessage({type:'OFFLINE_CACHE_ERROR',message:String(err?.message||err)})}})());});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==scopeURL.origin||!url.pathname.startsWith(scopeURL.pathname))return;
 if(event.request.mode==='navigate'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match('./index.html');if(cached)return cached;try{return await fetch(event.request)}catch{return new Response('オフライン保存は未完了です。オンラインで一度開いてください。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})}})());return;
 }
 if(ASSETS.some(x=>new URL(x,scopeURL).href===url.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(event.request)||fetch(event.request)})());
 }
});
