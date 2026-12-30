/* Shows reminders that arrive while the app is closed. It keeps no copy of the site, so updates appear at once. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let n={};try{n=e.data.json().notification||{}}catch(x){}
  e.waitUntil(Promise.all([self.registration.showNotification(n.title||'The Magic of America',{body:n.body||'You have a reminder.',tag:n.tag||'reminder',renotify:true,icon:'assets/icon-192.png',badge:'assets/icon-192.png',data:{url:n.navigate||'./#today'}}),n.app_badge!=null&&navigator.setAppBadge?navigator.setAppBadge(+n.app_badge||0).catch(()=>{}):null]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data?.url||'./#today',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{for(const c of L)if(c.url.startsWith(self.registration.scope)){await c.focus().catch(()=>{});c.postMessage({open:u});return}return self.clients.openWindow(u)}))});
