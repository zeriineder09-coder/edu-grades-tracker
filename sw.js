/* v154 — بيان على Firebase: التطبيق الكامل محفوظ في الجهاز ويفتح منه دائمًا.
   - كل فتح للتطبيق يُخدم من ذاكرة الجهاز بلا تنزيل، فيعمل حتى لو بلغت استضافة Firebase حدّها اليومي أو انقطع الاتصال.
   - عند صدور إصدار جديد يمسح التطبيق الذاكرة، فتنزّل صفحة الفتح الخفيفة النسخة الجديدة مرة واحدة:
     من نسخة GitHub أولًا (mirror.json)، وإن تعذّر فمن Firebase (app.html). */
const C="app-v154.1220-2344",A="bayan-app";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./index.html","./manifest.webmanifest","./icon-192.png"]).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const appResp=()=>caches.open(A).then(c=>c.match("app"));
self.addEventListener("fetch",e=>{const q=e.request;let u;try{u=new URL(q.url)}catch(_){return}
 if(q.method!=="GET"||u.origin!==self.location.origin)return;
 if(q.mode==="navigate"){
  if(u.searchParams.has("loader"))return;
  e.respondWith(appResp().then(r=>r||fetch(q,{cache:"no-store"}).catch(()=>caches.match("./index.html").then(x=>x||Response.error()))));return}
 if(/(control|version|mirror)\.json$/.test(u.pathname)||/app\.html$/.test(u.pathname))return;
 e.respondWith(fetch(q).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return r}).catch(()=>caches.match(q)))});
async function getApp(v,urls){const list=(urls||[]).concat(["./app.html"]);
 for(const base of list){try{const url=base+(base.indexOf("?")<0?"?":"&")+"v="+encodeURIComponent(v||String(Date.now()));
   const r=await fetch(url,{cache:"no-store",mode:/^https?:/.test(base)&&!base.startsWith(self.location.origin)?"cors":"same-origin"});if(!r.ok)continue;
   const h=await r.text();if(h.length<200000||!/<html/i.test(h)||!/X3_FIREBASE/.test(h))continue;if(v&&h.indexOf(v)<0)continue;
   const c=await caches.open(A);await c.put("app",new Response(h,{headers:{"Content-Type":"text/html; charset=utf-8"}}));return{ok:true,src:base}}catch(_){}}
 return{ok:false}}
self.addEventListener("message",e=>{const d=e.data||{};if(d.t!=="get")return;
 e.waitUntil(getApp(d.v,d.urls).then(res=>self.clients.matchAll({includeUncontrolled:true,type:"window"}).then(cl=>cl.forEach(c=>c.postMessage(Object.assign({t:"got"},res))))))});
