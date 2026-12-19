/* GYANSETU offline app shell. Dynamic/API responses are never cached. */
const CACHE_NAME = "gyansetu-shell-v223";
const APP_SHELL = [
 "./","./index.html","./manifest.json","./manifest.webmanifest","./icons/gyansetu.svg","./icons/gyansetu-192.png","./icons/gyansetu-512.png","./student.html","./admin/","./admin/index.html","./admin/portal.js","./admin.html",
 "./dashboard.html","./offline.html","./ai-assistant.html","./subjects.html","./gk-gs.html","./curriculum.html","./maths-chapter.html",
 "./topic.html","./practice-hub.html","./materials.html","./pyq.html","./pyq-zone.html, './pyq-maker.html'",
 "./test.html","./practice-hub.html","./global-mobile.css","./exam-photo-studio.html","./resources.html","./current-affairs.html","./typing-speed-studio.html","./calculation-booster.html","./portal.js","./app-shell.js","./auth.js","./tab-app.js",
 "./data/syllabus.js","./pyq.html","./data/mathsData.js","./data/gkgsData.js","./notes/ssc-railway-indian-polity-basics.html","./notes/ssc-railway-polity-articles-schedules.html"
];
self.addEventListener("install", event => event.waitUntil((async () => {
 const cache=await caches.open(CACHE_NAME);
 await Promise.allSettled(APP_SHELL.map(path=>cache.add(path)));
 await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith("gyansetu-")&&key!==CACHE_NAME).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||/\/rest\/|\/auth\/|\/functions\//.test(url.pathname)||url.pathname.endsWith("/job-alerts.json"))return;
 if(request.mode==="navigate"){
  event.respondWith((async()=>{
   try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_NAME);cache.put(request,response.clone());}return response;}
   catch{return (await caches.match(request))||(await caches.match("./offline.html"))||(await caches.match("./index.html"))||Response.error();}
  })());return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(request);if(cached)return cached;
  try{const response=await fetch(request);if(response.ok&&response.type==="basic"){const cache=await caches.open(CACHE_NAME);cache.put(request,response.clone());}return response;}
  catch{return cached||Response.error();}
 })());
});