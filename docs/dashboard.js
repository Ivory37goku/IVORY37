const repo = 'https://github.com/Ivory37goku/ivory37-control-laboral';
const clientRepo = 'https://github.com/Ivory37goku/gestion-clientes';
const statuses = ['Pendiente', 'En curso', 'Bloqueada', 'Verificada'];
const key = 'control-laboral-updates-v1';
const clientKey = 'gestion-clientes-updates-v1';
const initial = {
  "tasks": [],
  "logs": [],
  "notes": [],
  "versions": [
    {
      "title": "v3.3.45 · Android",
      "platform": "Android",
      "artifact": "control-laboral-3.3.45-android-paralelo.apk",
      "link": "https://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45/downloads/control-laboral-3.3.45-android-paralelo.apk",
      "checksum": "196bec71353cc74a2f3129e6e38504c1fea5feb56dff6b36924a8711d69c3f6d",
      "commit": "262e467",
      "detail": "Edición paralela de Android."
    },
    {
      "title": "v3.3.45 · Linux · AppImage",
      "platform": "Linux · AppImage",
      "artifact": "control-laboral-3.3.45-linux-x64.AppImage",
      "link": "https://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45/downloads/control-laboral-3.3.45-linux-x64.AppImage",
      "checksum": "59e34d43891d66fe19f0368c6b695b4c7eeb3045ee1f5af6f03d151190a79e0a",
      "commit": "262e467",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v3.3.45 · Linux · DEB",
      "platform": "Linux · DEB",
      "artifact": "control-laboral-3.3.45-linux-amd64.deb",
      "link": "https://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45/downloads/control-laboral-3.3.45-linux-amd64.deb",
      "checksum": "e8cd28561d760735f308dd37d60a8b69109940c9580f0d629743e27ef7f431c3",
      "commit": "262e467",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v3.3.45 · Windows",
      "platform": "Windows",
      "artifact": "control-laboral-3.3.45-windows.exe",
      "link": "https://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45/downloads/control-laboral-3.3.45-windows.exe",
      "checksum": "78a71e89c5ff32ab42aee6e50c2bdf758e5868fc05b3c9b73c49129f6004211b",
      "commit": "262e467",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v3.3.45 · Linux · RPM",
      "platform": "Linux · RPM",
      "artifact": "control-laboral-3.3.45-linux-x86_64.rpm",
      "link": "https://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45/downloads/control-laboral-3.3.45-linux-x86_64.rpm",
      "checksum": "85394b6cf133395c03f85a674e7badcd649293541b7c9fbd9efda028fac4b318",
      "commit": "262e467",
      "detail": "Instalador publicado en GitLab."
    }
  ],
  "guide": "Consulta la última publicación de Control Laboral para ver las descargas y las notas de versión.\nhttps://gitlab.com/Ivory37goku/ivory37-control-laboral/-/releases/v3.3.45"
};
const clientInitial = {
  "tasks": [],
  "logs": [],
  "notes": [],
  "versions": [
    {
      "title": "v1.0.76 · Android",
      "platform": "Android",
      "artifact": "gestion-clientes-1.0.76-android.apk",
      "link": "https://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76/downloads/gestion-clientes-1.0.76-android.apk",
      "checksum": "e3768fb2d579aff31028e5129ef5e7bdd02abbfcb13e86ec95f8abb7d8e51f74",
      "commit": "41cfddf",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v1.0.76 · Linux · AppImage",
      "platform": "Linux · AppImage",
      "artifact": "gestion-clientes-1.0.76-linux-x64.AppImage",
      "link": "https://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76/downloads/gestion-clientes-1.0.76-linux-x64.AppImage",
      "checksum": "cd4365ffd291179d7babfc1a1098d6df7c91507c353c374353c01fc13859d637",
      "commit": "41cfddf",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v1.0.76 · Linux · DEB",
      "platform": "Linux · DEB",
      "artifact": "gestion-clientes-1.0.76-linux-amd64.deb",
      "link": "https://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76/downloads/gestion-clientes-1.0.76-linux-amd64.deb",
      "checksum": "614a90befcd5fdb8851df4bd51ce8f3cd05a0b1c623a73de87bafdcc0521dfa8",
      "commit": "41cfddf",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v1.0.76 · Windows",
      "platform": "Windows",
      "artifact": "gestion-clientes-1.0.76-windows.exe",
      "link": "https://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76/downloads/gestion-clientes-1.0.76-windows.exe",
      "checksum": "2d5af48686d69b5215409126234186526284c98a04f080aef1313bd60d691041",
      "commit": "41cfddf",
      "detail": "Instalador publicado en GitLab."
    },
    {
      "title": "v1.0.76 · Linux · RPM",
      "platform": "Linux · RPM",
      "artifact": "gestion-clientes-1.0.76-linux-x86_64.rpm",
      "link": "https://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76/downloads/gestion-clientes-1.0.76-linux-x86_64.rpm",
      "checksum": "8167359d242317b840b4ad098b7bf087e3cd567e345cb1749964511ef0d220da",
      "commit": "41cfddf",
      "detail": "Instalador publicado en GitLab."
    }
  ],
  "guide": "Consulta la última publicación de Gestión Clientes para ver las descargas y las notas de versión.\nhttps://gitlab.com/Ivory37goku/gestion-clientes/-/releases/v1.0.76"
};

function readData(storageKey, defaults) {
  const fresh = JSON.parse(JSON.stringify(defaults));
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return fresh;
    for (const collection of ['tasks', 'logs', 'notes']) {
      if (Array.isArray(saved[collection]) && saved[collection].every(record =>
        record && typeof record === 'object' && !Array.isArray(record))) {
        fresh[collection] = saved[collection];
      }
    }
    const versionLinks = new Set(fresh.versions.map(version => version.link));
    if (Array.isArray(saved.versions)) {
      for (const version of saved.versions) {
        if (version && typeof version === 'object' && !versionLinks.has(version.link)) {
          fresh.versions.push(version);
        }
      }
    }
    if (typeof saved.guide === 'string') fresh.guide = saved.guide;
  } catch (error) {
    console.warn('No se pudo leer el tablero guardado.', error);
  }
  return fresh;
}
const laboralData = readData(key, initial);
const clientData = readData(clientKey, clientInitial);
let data = laboralData;
let isClient = false;
const view = document.querySelector('#view');
const modal = document.querySelector('#modal');
const form = document.querySelector('#editor');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const href = url => /^https?:\/\//i.test(url ?? '') ? esc(url) : '';
const options = (values, selected) => values.map(value => `<option ${value === selected ? 'selected' : ''}>${esc(value)}</option>`).join('');
const btn = (label, action, index = '', secondary = false) => `<button class="${secondary ? 'secondary' : ''}" data-action="${action}" data-index="${index}">${label}</button>`;
const table = (headers, rows, empty) => rows.length ? `<div class="table"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<p class="muted">${empty}</p>`;
let taskFilter = 'Todas';
let file = 'app.js';
let compare = [0,1];
let modalTarget = null;
let generation = 0;

function persist() {
  try { localStorage.setItem(isClient ? clientKey : key, JSON.stringify(data)); }
  catch { alert('No se pudo guardar. Comprueba el espacio o los permisos de almacenamiento del navegador.'); }
}

function heading(title, description, badge) {
  return `<section class="hero"><div><h1>${title}</h1><p>${description}</p></div>${badge ? `<span class="tag">${badge}</span>` : ''}</section>`;
}

function tasks() {
  const mandatory = data.tasks.filter(task=>task.priority === 'Publicación');
  const done = mandatory.filter(task=>task.status === 'Verificada').length;
  const blocked = mandatory.filter(task=>task.status === 'Bloqueada').length;
  const improvements = data.tasks.filter(task => task.priority === 'Mejora');
  const verifiedImprovements = improvements.filter(task => task.status === 'Verificada').length;
  const rows = data.tasks.flatMap((t,i) => taskFilter === 'Todas' || t.priority === taskFilter ? [`<tr><td><strong>${esc(t.title)}</strong><p class="notes muted">${esc(t.detail)}</p></td><td><span class="tag ${t.priority==='Publicación'?'warn':''}">${esc(t.priority)}</span></td><td><select aria-label="Estado de ${esc(t.title)}" data-task="${i}">${options(statuses,t.status)}</select></td><td>${btn('Editar','tasks',i,true)}</td></tr>`] : []);
  return heading('Actualización de '+(isClient ? 'Gestión Clientes' : 'Control Laboral'),'Controla el trabajo sobre el repositorio original hasta verificar una nueva versión instalable.',isClient ? 'Versión · 1.0.76' : 'Versión · 3.3.45') +
    `<div class="stats"><div class="card">Publicación verificada<strong class="metric">${done} / ${mandatory.length}</strong></div><div class="card">Bloqueos de publicación<strong class="metric">${blocked}</strong></div><div class="card">Mejoras verificadas<strong class="metric">${verifiedImprovements} / ${improvements.length}</strong></div></div>
    <section class="panel"><div class="row"><h2>Tareas de actualización</h2><div class="row"><select id="filter" aria-label="Filtrar por tipo de tarea">${options(['Todas','Publicación','Mejora'],taskFilter)}</select>${btn('Nueva tarea','tasks')}</div></div>
    ${table(['Tarea','Tipo','Estado','Acción'],rows,'Sin tareas para este filtro.')}</section>`;
}

function logs() {
  const rows = data.logs.map((l,i)=>`<tr><td>${esc(l.date)}</td><td><strong>${esc(l.title)}</strong><p class="notes muted">${esc(l.detail)}</p></td><td>${esc(l.version)}</td><td>${esc(l.kind)}</td><td><span class="tag">${esc(l.status)}</span></td><td>${btn('Editar','logs',i,true)}</td></tr>`);
  return heading('Bitácora de APK','Registra cambios, errores de compilación y resultados de instalación.') +
    `<section class="panel"><div class="row"><h2>Entradas</h2>${btn('Nueva entrada','logs')}</div>${table(['Fecha','Entrada','Versión','Tipo','Estado','Acción'],rows,'Aún no hay entradas. Puedes incluir el comando ejecutado, el error y cómo se resolvió.')}</section>`;
}

function code() {
  const rows = data.notes.flatMap((n,i)=>n.file===file?[`<tr><td>${esc(n.line || 'General')}</td><td><strong>${esc(n.title)}</strong><p class="notes muted">${esc(n.detail)}</p></td><td>${btn('Editar','notes',i,true)}</td></tr>`]:[]);
  return heading('Código actual', 'Consulta el archivo publicado en main y guarda notas por línea.') +
    `<section class="panel"><div class="row"><div class="row">${['app.js','index.html'].map(name=>btn(name,'file',name,name!==file)).join('')}</div><a href="${isClient ? clientRepo : repo}/blob/main/${file}">Abrir ${file} en GitHub</a></div>
    <label>Buscar en ${file}<input id="code-search" type="search" placeholder="Texto o función"></label><div id="match-count" class="muted" aria-live="polite"></div><pre id="source" tabindex="0">Cargando código…</pre></section>
    <section class="panel"><div class="row"><h2>Notas de ${file}</h2>${btn('Nueva nota','notes')}</div>${table(['Línea','Nota','Acción'],rows,'Aún no hay notas para este archivo.')}</section>`;
}

function versions() {
  const selector = (label, index) => `<label>${label}<select data-compare="${index}">${data.versions.map((v,i)=>`<option value="${i}" ${i===compare[index]?'selected':''}>${esc(v.title)}</option>`).join('')}</select></label>`;
  const value = (version, field) => esc(data.versions[version]?.[field] || 'Por registrar');
  return heading('Versiones y firma','Consulta los instaladores publicados y registra sus resultados de instalación.') +
    `<section class="panel" data-live-release="${isClient ? 'gestion-clientes' : 'ivory37-control-laboral'}" hidden>
      <div class="row"><h2>Última versión en GitHub</h2><span class="tag ok" data-live-version></span></div>
      <p class="row"><a data-live-extension="apk">Descargar APK</a><a data-live-extension="exe">Descargar EXE</a><a data-live-extension="deb">Descargar DEB</a><a data-live-extension="rpm">Descargar RPM</a><a data-live-extension="appimage">Descargar AppImage</a></p>
    </section>` +
    `<section class="panel"><div class="row"><h2>Instaladores y versiones registradas</h2>${btn('Añadir versión','versions')}</div><p class="muted">Instaladores publicados de Android, Windows y Linux.</p>
    <div class="grid">${data.versions.map((v,i)=>`<article class="card"><div class="row"><strong>${esc(v.title)}</strong>${btn('Editar','versions',i,true)}</div><p class="notes muted">${esc(v.detail)}</p>${href(v.link)?`<a href="${href(v.link)}">${esc(v.artifact || 'Abrir referencia del APK')}</a>`:esc(v.artifact)}</article>`).join('')}</div></section>
    <section class="panel"><h2>Comparar versiones</h2><div class="grid">${selector('Versión base',0)}${selector('Versión a comparar',1)}</div>${table(['Campo',value(compare[0],'title'),value(compare[1],'title')],[['Plataforma','platform'],['Archivo','artifact'],['SHA-256 del archivo','checksum'],['Commit','commit'],['Paquete','packageId'],['versionCode','versionCode'],['SHA-256 del certificado','cert'],['Prueba de actualización','test'],['Notas','detail']].map(([label,field])=>`<tr><th scope="row">${label}</th><td class="notes">${value(compare[0],field)}</td><td class="notes">${value(compare[1],field)}</td></tr>`),'')}</section>
    <section class="panel"><div class="row"><h2>Instrucciones de compilación y firma</h2>${btn('Editar instrucciones','guide', '',true)}</div><p class="notes">${esc(data.guide)}</p></section>`;
}

async function loadCode(ticket) {
  const sourceFile = file;
  try {
    const slug = isClient ? 'gestion-clientes' : 'ivory37-control-laboral';
    const response = await fetch('https://raw.githubusercontent.com/Ivory37goku/' + slug + '/main/' + sourceFile, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error();
    const lines = (await response.text()).split(/\r?\n/);
    if (ticket !== generation) return;
    const source = document.querySelector('#source');
    const search = document.querySelector('#code-search');
    const count = document.querySelector('#match-count');
    function show() {
      const query = search.value.trim().toLowerCase();
      let matches = 0;
      source.innerHTML = lines.map((line,i)=>{
        const hit = query && line.toLowerCase().includes(query);
        if (hit) matches++;
        return `<span class="code-line${hit?' hit':''}"><b>${i+1}</b>${esc(line)}</span>`;
      }).join('');
      count.textContent = query ? `${matches} líneas coincidentes` : `${lines.length} líneas`;
      if (query && matches) source.querySelector('.hit').scrollIntoView({block:'nearest'});
    }
    search.addEventListener('input',show);
    show();
  } catch {
    if (ticket === generation) document.querySelector('#source').textContent = 'No se pudo consultar el código. Abre el archivo en GitHub.';
  }
}

const views = {tareas:tasks,codigo:code,bitacora:logs,versiones:versions};
function render() {
  const route = location.hash.slice(1);
  const appPage = [...document.querySelectorAll('.app-switch a')].some(link => link.hash === location.hash && route.startsWith('app/'));
  const home = !route || route === 'inicio' || appPage;
  document.body.classList.toggle('catalog-home',home);
  const nextClient = route === 'clientes' || route.startsWith('clientes/');
  if (nextClient !== isClient) {
    isClient = nextClient;
    data = isClient ? clientData : laboralData;
    taskFilter = 'Todas';
    file = 'app.js';
    compare = [0,1];
    if (modal.open) modal.close();
  }
  const section = isClient ? route.split('/')[1] : route;
  const page = Object.prototype.hasOwnProperty.call(views, section) ? section : 'tareas';
  document.querySelector('.downloads').hidden = !home;
  document.querySelector('nav').hidden = home;
  document.querySelector('.asidefoot').hidden = home;
  document.querySelector('footer').hidden = home;
  view.hidden = home;
  document.querySelector('#app-name').textContent = isClient ? 'Gestión Clientes' : 'Control Laboral';
  const repository = document.querySelector('#repository');
  repository.href = isClient ? clientRepo : repo;
  repository.textContent = isClient ? 'Ivory37goku / Gestión Clientes' : 'Ivory37goku / Control Laboral';
  document.querySelectorAll('.app-switch a').forEach(link=>{
    const selected = home ? link.hash === (appPage ? location.hash : '#inicio') : false;
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const ticket = ++generation;
  if (home) return;
  document.querySelectorAll('nav a').forEach(link=>{
    const target = link.hash.split('/').pop().replace(/^#/,'');
    link.href = (isClient ? '#clientes/' : '#')+target;
    if (target === page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  view.innerHTML = views[page]();
  window.IVORY37Releases?.renderSummary();
  if (page === 'codigo') loadCode(ticket);
}

const schemas = {
  tasks:[['title','Tarea','required'],['detail','Detalle y evidencia','textarea'],['priority','Tipo de tarea',['Publicación','Mejora']],['status','Estado',statuses]],
  logs:[['title','Título','required'],['date','Fecha','date'],['version','Versión o commit'],['kind','Tipo',['Cambio','Error de compilación','Firma','Instalación','Prueba']],['status','Estado',['Abierta','En investigación','Resuelta','Registrada']],['detail','Comando, salida y resolución','textarea']],
  notes:[['title','Nota','required'],['line','Línea o intervalo'],['detail','Detalle','textarea']],
  versions:[['title','Versión','required'],['platform','Plataforma'],['artifact','Nombre del instalador'],['link','Enlace al instalador','url'],['checksum','SHA-256 del archivo'],['commit','Commit'],['packageId','Paquete Android'],['versionCode','versionCode'],['cert','SHA-256 del certificado'],['test','Resultado de la instalación'],['detail','Notas','textarea']],
  guide:[['text','Pasos de compilación y firma','textarea']]
};
const titles = {tasks:'Tarea',logs:'Entrada de bitácora',notes:'Nota de '+file,versions:'Versión',guide:'Instrucciones de compilación y firma'};
function edit(action, index) {
  const record = action === 'guide' ? {text:data.guide} : data[action][index] ?? {};
  modalTarget = {action,index};
  document.querySelector('#formTitle').textContent = action === 'notes' ? 'Nota de '+file : titles[action];
  document.querySelector('#fields').innerHTML = schemas[action].map(([name,label,type])=>{
    const date = new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const current = record[name] ?? (type === 'date' ? date : '');
    const control = Array.isArray(type) ? `<select name="${name}">${options(type,current)}</select>` :
      type === 'textarea' ? `<textarea name="${name}">${esc(current)}</textarea>` :
      `<input name="${name}" value="${esc(current)}" type="${['url','date'].includes(type)?type:'text'}" ${type==='required'?'required':''}>`;
    return `<label>${label}${control}</label>`;
  }).join('');
  modal.showModal();
}
document.querySelector('#cancel').onclick = () => modal.close();
form.addEventListener('submit',event=>{
  event.preventDefault();
  const {action,index} = modalTarget;
  const record = Object.fromEntries(new FormData(form));
  if (action === 'guide') data.guide = record.text;
  else {
    if (action==='notes') record.file = file;
    if (index==='') {
      data[action].push(record);
      if (action==='versions') compare[1]=data.versions.length-1;
      if (action==='tasks') taskFilter='Todas';
    } else data[action][index] = record;
  }
  persist();
  modal.close();
  render();
});
view.addEventListener('click',event=>{
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const {action,index}=button.dataset;
  if (action==='file') { file=index; render(); }
  else edit(action,index);
});
view.addEventListener('change',event=>{
  const control = event.target;
  if (control.id==='filter') taskFilter=control.value;
  if ('task' in control.dataset) {
    data.tasks[control.dataset.task].status=control.value;
    persist();
  }
  if ('compare' in control.dataset) compare[control.dataset.compare]=Number(control.value);
  render();
});
window.addEventListener('hashchange',render);
render();
