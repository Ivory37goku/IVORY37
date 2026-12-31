(() => {
  const root=document.getElementById('biblioteca');
  const picker=document.querySelector('.platform-picker');
  const rows=()=>Array.from(root.querySelectorAll('.producto'));
  function activeApp(){
    const route=location.hash.match(/^#app\/(.+)$/)?.[1];
    return rows().find(row=>row.dataset.app===route);
  }
  function filter(){
    const active=activeApp();
    const os=active?'all':picker.querySelector(':checked').value;
    picker.hidden=!!active;
    const downloads=root.closest('.downloads');
    downloads.classList.toggle('app-detail-view',!!active);
    if(active)delete downloads.dataset.platform;
    else downloads.dataset.platform=os;
    let count=0;
    for(const row of rows()){
      const links=Array.from(row.querySelectorAll('.paquetes a'));
      for(const a of links)a.hidden=os!=='all' && a.dataset.os!=='all' && !a.dataset.os.split(' ').includes(os);
      row.hidden=active ? row!==active : !links.some(a=>!a.hidden);
      if(row.hidden)row.open=false;
      else count++;
    }
    document.getElementById('total').textContent=count+(count===1?' app':' apps');
    document.getElementById('total').hidden=!!active;
    document.getElementById('downloads-title').textContent=active?.querySelector('summary strong')?.textContent||'Aplicaciones';
  }
  function bind(row){
    row.addEventListener('toggle',()=>{
      if(!row.open||activeApp())return;
      for(const other of rows())if(other!==row)other.open=false;
      requestAnimationFrame(()=>{
        const top=row.getBoundingClientRect().top;
        if(top<0||top>innerHeight-200)row.scrollIntoView({block:'start'});
      });
    });
    const card=row.querySelector('.app-card');
    if(!card)return;
    const sync=()=>{
      if(!row.querySelector('.apk-directa')) row.querySelector('em').textContent=card.querySelector('[data-release-version]').textContent.replace(/^v/,'');
      for(const a of row.querySelectorAll('.paquetes a')){
        if(a.classList.contains('apk-directa'))continue;
        const type=a.textContent.startsWith('APK')?'apk':a.textContent.toLowerCase();
        const source=card.querySelector('[data-extension="'+type+'"] a.download-link');
        if(source)a.href=source.href;
      }
    };
    new MutationObserver(sync).observe(card.querySelector('.release-downloads'),{subtree:true,attributes:true,attributeFilter:['href']});
    sync();
  }
  const nativeApp=location.hostname==='appassets.androidplatform.net'||!!window.creacionesDesktop;
  if(nativeApp){
    if(window.creacionesDesktop){
      const guide=document.getElementById('creaciones-app');
      guide.querySelector('summary').textContent='Avisos de actualización';
      guide.querySelector('p').remove();
    }
    document.body.classList.add('app-local');
    document.querySelectorAll('.app-card-actions .manage-link,.ios-platform,.paquetes a[data-os="all"],.paquetes a[href$=".zip"]').forEach(el=>el.remove());
    picker.querySelector('[value=ios]').closest('label').hidden=true;
    document.querySelectorAll('.producto[data-app=PY],.producto[data-app=creaciones]').forEach(row=>{
      const note=document.createElement('p');note.className='muted';
      note.textContent='Algunas descargas requieren iniciar sesión en Creaciones o GitHub.';
      row.querySelector('.paquetes').after(note);
    });
  }
  window.showInstalledApps=installed=>{
    for(const row of rows()){
      const box=row.querySelector('.paquetes');
      box.querySelector('.launch')?.remove();
      const id=row.dataset.app.toLowerCase();
      if(!installed.includes(id))continue;
      const a=document.createElement('a');
      a.className='launch';a.href='ivory-app://'+id;a.dataset.os='android';a.textContent='Abrir aplicación';box.prepend(a);
    }
    filter();
  };
  rows().forEach(bind);
  picker.hidden=false;
  picker.addEventListener('change',filter);
  const params=new URLSearchParams(location.search);
  const requested=params.get('app')||params.get('descarga');
  const target=rows().find(row=>row.dataset.app===requested);
  if(picker.querySelector(':checked').value!=='all')picker.querySelector('[value=all]').click();
  function route(){
    const active=activeApp();
    if(active){
      active.open=true;
      const more=active.querySelector('.avanzado');
      if(more)more.open=true;
    }
    filter();
  }
  window.addEventListener('catalog-add',e=>{bind(e.detail);route()});
  window.addEventListener('hashchange',route);
  if(target&&!location.hash)location.replace('#app/'+target.dataset.app);
  route();
})();
