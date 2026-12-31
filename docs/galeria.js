(()=>{
 const list = ()=>document.querySelectorAll('#biblioteca .producto');
 function refresh() {
   const radio=document.querySelector('.platform-picker :checked');
   const android=!radio||['all','android'].includes(radio.value)||location.hash.startsWith('#app/');
   document.querySelector('.nuevas').hidden=!android||location.hash.startsWith('#app/');
   for(const row of list()){
     const qr=row.querySelector('.qr-directo');
     qr.hidden=!android;
     row.querySelector('.apk-info').hidden=!android;
   }
 }
 function bindQR(row){
   const box=row.querySelector('.qr-directo');
   box.addEventListener('toggle',()=>{
     if(!box.open||typeof qrcode!=='function')return;
     const qr=qrcode(0,'M');
     qr.addData(row.querySelector('.apk-directa').href,'Byte');qr.make();
     box.querySelector('img').src=qr.createDataURL(6,24);
   });
 }
 list().forEach(bindQR);
 window.addEventListener('catalog-add',e=>{bindQR(e.detail);refresh()});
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

 const cache='ivory.catalog.v2';
 const root=document.querySelector('#biblioteca');
 const template=root.querySelector('[data-package="com.ivory37.ai"]');
 const ok=a=>a&&/^[a-zA-Z]\w*(\.\w+)+$/.test(a.package)&&typeof a.name==='string'&&
   typeof a.version==='string'&&Number.isInteger(a.versionCode)&&
   /^https:\/\/github\.com\/Ivory37goku\/IVORY37\/raw\/main\/apk\/[\w.-]+\.apk$/.test(a.url);
 function apply(data){
   if(data?.schema!==1||!Array.isArray(data.apps))return;
   for(const a of data.apps.filter(ok)){
     const selector='[data-package="'+a.package+'"]';
     let row=root.querySelector('.producto'+selector);
     let card=document.querySelector('.nueva'+selector);
     if(!row){
       const key='pkg-'+a.package;
       if(!card){
         card=document.querySelector('.nueva[data-package="com.ivory37.ai"]').cloneNode(true);
         card.dataset.package=a.package;
         card.querySelector('.portada').href='#app/'+key;
         card.querySelector('img').src='assets/ivory37-logo.webp';
         card.querySelector('strong').textContent=a.name;
         document.querySelector('.nuevas').prepend(card);
       }
       row=template.cloneNode(true);
       row.querySelector(".launch")?.remove();row.hidden=false;row.open=false;row.id='app-'+key;row.dataset.app=key;row.dataset.package=a.package;
       row.querySelector('summary strong').textContent=a.name;
       row.querySelector('summary small').textContent='Android';
       row.querySelector('summary img').src=card?.querySelector('img')?.src||'assets/ivory37-logo.webp';
       row.querySelector('.app-ficha').textContent='Aplicación Android de IVORY37';
       row.querySelector('[data-os="all"]')?.remove();
       row.querySelector('figcaption').textContent=a.name+' · Android';
       const img=row.querySelector('figure img');img.removeAttribute('src');img.alt='QR para descargar '+a.name;
       row.querySelector('.qr-directo').open=false;
       const nav=document.createElement('a');nav.href='#app/'+key;nav.textContent=a.name;
       nav.setAttribute('aria-controls',row.id);document.querySelector('.app-switch').append(nav);
       template.parentNode.append(row);
       window.dispatchEvent(new CustomEvent('catalog-add',{detail:row}));
     }
     if(card)tarjeta(card,a.name,a.version,a.url);
     if(row.querySelector('.apk-directa').href!==a.url&&row.querySelector('.qr-directo').open)row.querySelector('.qr-directo').open=false;
     ficha(row,a.version,a.url);
   }
 }
 try{apply(JSON.parse(localStorage.getItem(cache)))}catch{}
 let pending=false;
 async function sync(){
   if(pending||document.hidden)return;
   pending=true;
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
   try{
     const r=await fetch('https://raw.githubusercontent.com/Ivory37goku/IVORY37/main/versiones.json?t='+Math.floor(Date.now()/60000),{cache:'no-store',signal:ctrl.signal});
     if(!r.ok)return;
     const data=await r.json();
     if(data.schema!==1||!Array.isArray(data.apps)||!data.apps.some(ok))return;
     apply(data);localStorage.setItem(cache,JSON.stringify(data));
   }catch{}finally{clearTimeout(timer);pending=false}
 }
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('online',sync);
 window.addEventListener('ivory-resume',sync);
 setInterval(sync,300000);sync();
})();
