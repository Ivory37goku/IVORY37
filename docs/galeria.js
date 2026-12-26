(()=>{
 const list = document.querySelectorAll('#biblioteca .producto');
 function refresh() {
   const radio=document.querySelector('.platform-picker :checked');
   const android=!radio||['all','android'].includes(radio.value)||location.hash.startsWith('#app/');
   document.querySelector('.nuevas').hidden=!android||location.hash.startsWith('#app/');
   for(const row of list){
     const qr=row.querySelector('.qr-directo');
     qr.hidden=!android;
     row.querySelector('.apk-info').hidden=!android;
   }
 }
 for(const row of list){
   const box=row.querySelector('.qr-directo');
   box.addEventListener('toggle',()=>{
     if(!box.open||typeof qrcode!=='function')return;
     const qr=qrcode(0,'M');
     qr.addData(row.querySelector('.apk-directa').href,'Byte');qr.make();
     box.querySelector('img').src=qr.createDataURL(6,24);
   });
 }
 document.querySelector('.platform-picker').addEventListener('change',refresh);
 window.addEventListener('hashchange',refresh);
 refresh();
})();

/* Las versiones de la portada se leen al abrir: lo escrito en la página solo sirve sin conexión. */
(()=>{
 const link='https://github.com/Ivory37goku/';
 function tarjeta(card,name,version,url){
   card.querySelector('small').textContent=version+' · Android';
   const a=card.querySelector('.pie a');
   a.href=url;a.setAttribute('aria-label','Descargar APK de '+name+' '+version);
 }
 function ficha(row,version,url){
   const a=row.querySelector('.apk-directa');
   a.href=url;a.textContent='Descargar APK · '+version;
   row.querySelector('summary em').textContent=version;
   row.querySelector('.qr-directo summary').textContent='QR para Android · '+version;
 }
 // El evento llega antes de que la ficha cambie su enlace: se espera a que lo haga.
 window.addEventListener('creaciones:release-ready',({detail})=>setTimeout(()=>{
   const card=document.querySelector('.nueva[data-repo="'+detail.repository+'"]');
   const apk=document.querySelector('.app-card[data-repository="'+detail.repository+'"] [data-extension="apk"] a.download-link');
   if(card&&apk)tarjeta(card,detail.name,detail.tag.replace(/^v/,''),apk.href);
 }));
 fetch('https://raw.githubusercontent.com/Ivory37goku/IVORY37/main/versiones.json',{cache:'no-cache',signal:AbortSignal.timeout?.(6000)})
   .then(r=>{if(!r.ok)throw Error('Lista no disponible');return r.json();})
   .then(list=>{
     if(list.schema!==1)return;
     for(const app of list.apps){
       if(!app.url.startsWith(link)||!/\.apk$/.test(app.url))continue;
       for(const el of document.querySelectorAll('[data-package="'+CSS.escape(app.package)+'"]'))
         (el.matches('.nueva')?tarjeta(el,app.name,app.version,app.url):ficha(el,app.version,app.url));
     }
   }).catch(()=>{/* Sin conexión se queda lo escrito en la página. */});
})();
