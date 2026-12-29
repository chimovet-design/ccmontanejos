// Club Ciclista Montanejos: instalación, avisos y modo sin cobertura.
// Con conexión siempre se usa lo último de internet; la copia guardada solo se usa si no hay cobertura.
const V='ccm-v2',TILES='ccm-tiles',GPXC='ccm-gpx';
const SHELL=['./','index.html','app.css','app.js','config.js','manifest.json','logo-club.png','logo-carretera.png','logo-btt.png','logo-emtb.png','icon-192.png','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![V,TILES,GPXC].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const recorta=async(n,max)=>{const c=await caches.open(n),ks=await c.keys();for(let i=0;i<ks.length-max;i++)await c.delete(ks[i])};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){if(/\.(mp4|jpg|jpeg|webm)$/i.test(u.pathname))return;
    e.respondWith(fetch(q).then(r=>{if(r.ok){const cp=r.clone(),cp2=u.search?r.clone():null;caches.open(V).then(c=>{c.put(q,cp);if(cp2)c.put(u.origin+u.pathname,cp2)}).catch(()=>{})}return r}).catch(async()=>(await caches.match(q))||(await caches.match(u.origin+u.pathname))||(q.mode==='navigate'?await caches.match('index.html'):undefined)||Response.error()));return}
  if(u.hostname.endsWith('tile.openstreetmap.org')){e.respondWith(caches.open(TILES).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);c.put(q,r.clone()).then(()=>Math.random()<.05&&recorta(TILES,500)).catch(()=>{});return r}));return}
  if(u.hostname==='cdnjs.cloudflare.com'){e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(q,cp));return r})));return}
  if(/\.gpx$/i.test(u.pathname)){e.respondWith(fetch(q).then(r=>{if(r.ok){const cp=r.clone();caches.open(GPXC).then(c=>c.put(q,cp).then(()=>recorta(GPXC,60)))}return r}).catch(async()=>(await caches.match(q))||Response.error()));return}
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={titulo:'Club Ciclista Montanejos',texto:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.titulo||'Club Ciclista Montanejos',{body:d.texto||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,data:{url:d.url||'./'},actions:/^Nueva salida/.test(d.titulo||'')&&/#salida-/.test(d.url||'')?[{action:'voy',title:'🙋 Me apunto'},{action:'coche',title:'🚗 Voy en coche'}]:[]}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();let url=new URL(e.notification.data&&e.notification.data.url||'./',self.registration.scope);if(e.action&&/^#salida-/.test(url.hash)){url.searchParams.set('acc',e.action);url.searchParams.set('sid',url.hash.slice(8))}url=url.href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w){w.navigate(url);return w.focus()}}return clients.openWindow(url)}));
});
