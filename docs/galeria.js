(()=>{
 const list = ()=>document.querySelectorAll('#biblioteca .producto');
 const grid=document.querySelector('.nuevas');
 const total=document.getElementById('total');
 function platformCards(os){
   const cards=[];
   for(const row of list()){
     const links=Array.from(row.querySelectorAll('.paquetes a')).filter(a=>
       os==='ios' ? a.dataset.os==='all' && a.textContent.trim()==='Web' : a.dataset.os===os);
     if(!links.length)continue;
     const original=row.dataset.package && grid.querySelector('[data-package="'+row.dataset.package+'"]');
     const card=document.createElement('article');
     card.className='nueva plataforma';
     card.innerHTML='<a class="portada"><img alt=""></a><div class="pie"><div><strong></strong><small></small></div></div>';
     const name=row.querySelector('summary strong').textContent;
     const cover=card.querySelector('.portada');
     cover.href='#app/'+row.dataset.app;
     cover.setAttribute('aria-label','Abrir ficha de '+name);
     cover.querySelector('img').src=(original||row).querySelector('img').src;
     card.querySelector('strong').textContent=name;
     const version=row.querySelector('[data-release-version]')?.textContent.replace(/^v/,'');
     card.querySelector('small').textContent=os==='ios'?'Web · iOS':[version,os==='linux'?'Linux':'Windows'].filter(Boolean).join(' · ');
     for(const source of links){
       const a=source.cloneNode(true);
       a.hidden=false;
       if(os!=='ios')a.textContent='↓ '+source.textContent;
       card.querySelector('.pie').append(a);
     }
     cards.push(card);
   }
   return cards;
 }
 function render(){
   const os=document.querySelector('.platform-picker :checked')?.value||'all';
   const android=['all','android'].includes(os);
   grid.hidden=location.hash.startsWith('#app/');
   grid.querySelectorAll('.plataforma').forEach(c=>c.remove());
   for(const card of grid.children)card.hidden=!android;
   if(!android)grid.append(...platformCards(os));
   const count=grid.querySelectorAll('.nueva:not([hidden])').length;
   total.textContent=count+(count===1?' app':' apps');
 }
 new MutationObserver(()=>{
   if(!['all','android'].includes(document.querySelector('.platform-picker :checked')?.value))render();
 }).observe(document.getElementById('biblioteca'),{subtree:true,attributes:true,attributeFilter:['href'],childList:true});
 function refresh() {
   const radio=document.querySelector('.platform-picker :checked');
   const android=!radio||['all','android'].includes(radio.value)||location.hash.startsWith('#app/');
   render();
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

// Mantener la portada incluida si la descarga falla o el dispositivo está sin conexión.
if(location.hostname==='appassets.androidplatform.net'||window.creacionesDesktop){
  const covers=[...document.querySelectorAll('.nueva[data-package] .portada img')].map(img=>({
    img,file:img.getAttribute('src').split('/').pop()
  }));
  let generation=0;
  function updateCovers(){
    if(document.hidden||!navigator.onLine)return;
    const current=++generation;
    const stamp=Date.now();
    for(const {file} of covers){
      const probe=new Image();
      const path=file+'?v='+stamp;
      probe.onload=()=>{
        if(current!==generation)return;
        for(const img of document.querySelectorAll('.nueva .portada img, .producto>summary img')){
          if(new URL(img.src).pathname.endsWith('/'+file))img.src=probe.src;
        }
      };
      probe.onerror=()=>{
        if(current!==generation)return;
        probe.onerror=null;
        probe.src='https://ivory37goku.github.io/IVORY37/assets/'+path;
      };
      probe.src='https://raw.githubusercontent.com/Ivory37goku/IVORY37/main/docs/assets/'+path;
    }
  }
  let timer;
  function schedule(){clearTimeout(timer);timer=setTimeout(updateCovers,250)}
  schedule();
  for(const event of ['online','ivory-resume','pageshow'])window.addEventListener(event,schedule);
  document.addEventListener('visibilitychange',schedule);
  setInterval(schedule,300000);
}
