(() => {
  const owner = 'Ivory37goku';
  const cards = Array.from(document.querySelectorAll('.app-card[data-repository]'));
  const status = document.querySelector('#release-status');
  const refresh = document.querySelector('#refresh-releases');
  const available = new Map();
  const versionViews = new Map();
  const installedVersions = new Map();
  const lastDownloads = new Map();
  const lastDownloadKey = (repository, type) => 'ivory37.last-download.' + repository + (type ? '.' + type : '');
  const platformTypes = { android: 'apk', windows: 'exe' };
  const linuxTypes = ['deb', 'rpm', 'appimage'];
  const lastDownload = (repository, type) => lastDownloads.get(lastDownloadKey(repository, type));
  const formatDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'Atlantic/Canary' });
  const installerLabels = { apk: 'APK Android', exe: 'EXE Windows', deb: 'DEB Linux', rpm: 'RPM Fedora', appimage: 'AppImage Linux' };
  const interval = 60_000;
  const publicationInterval = 5 * interval;
  let lastPublicationCheck = 0;
  let lastCheck = 0;
  let checking = false;

  const editions = window.catalogoIvory || {};
  const permitted = (repo, type) => repo !== 'PY' || type === 'exe';
  function editionAsset(repo, url) {
    if (!editions[repo] || !url) return false;
    const base = 'https://github.com/' + owner + '/' + repo + '/';
    return url.href.startsWith(base+'raw/refs/heads/main/descargas/') ||
      url.href.startsWith(base+'releases/download/') ||
      (repo==='PY' && url.href.startsWith(base+'raw/refs/heads/main/python-ivory37/Windows/')) ||
      (repo==='ivory37-iptv' && url.href.startsWith('https://ivory37goku.github.io/ivory37-iptv/'));
  }
  // PY y Creaciones son privados: solo estos proyectos publican también en GitLab.
  const gitlabRepositories = new Set(['ivory37-control-laboral', 'gestion-clientes', 'ivory37-iptv', 'ivory37-terminal']);
  const gitlabRoot = repository => `https://gitlab.com/${owner}/${repository}/-/releases/`;

  function versionParts(tag) {
    return /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag ?? '')?.slice(1).map(Number);
  }

  function compareVersions(a, b) {
    const first = versionParts(a);
    const second = versionParts(b);
    const i = first.findIndex((part, index) => part !== second[index]);
    return i === -1 ? 0 : first[i] - second[i];
  }

  function completeRelease(release, repository, parallelTag) {
    const parallelAndroid = Boolean(parallelTag && release?.tag_name === parallelTag);
    const tag = parallelAndroid ? release.tag_name.replace(/-preview\.\d+$/, '') : release?.tag_name;
    if (!release || release.draft || (release.prerelease && !parallelAndroid) || !release.published_at || !versionParts(tag)) return null;
    const prefix = `/${owner}/${repository}/releases/download/${release.tag_name}/`.toLowerCase();
    const date = new Date(release.published_at);
    if (!Number.isFinite(date.getTime())) return null;
    const installers = {};
    for (const asset of release.assets ?? []) {
      const extension = /\.(apk|exe|deb|rpm|appimage)$/i.exec(asset.name)?.[1].toLowerCase();
      if (!extension || !permitted(repository, extension) || asset.state !== 'uploaded' || (!editions[repository] && !release.gitlab && (!Number.isFinite(asset.size) || asset.size <= 0))) continue;
      if (extension === 'apk' && /(?:^|[ ._-])(?:debug|unsigned|preview|audit)(?:[ ._-]|$)/i.test(asset.name)) continue;
      if (extension === 'apk' && /[-_.]compatibilidad\.apk$/i.test(asset.name)) continue;
      let url;
      try { url = new URL(asset.browser_download_url); } catch (_) { continue; }
      if (release.gitlab) {
        if (gitlabRepositories.has(repository) && url.href.startsWith(gitlabRoot(repository) + release.tag_name + '/downloads/')) {
          installers[extension] ??= { url: url.href, name: asset.name };
        }
        continue;
      }
      if (editionAsset(repository,url) || (url?.origin === 'https://github.com' && url.pathname.toLowerCase().startsWith(prefix))) {
        installers[extension] ??= { url: url.href, name: asset.name };
      }
    }
    return {
      tag, date, installers, parallelAndroid,
      body: typeof release.body === 'string' ? release.body : '',
      source: release.gitlab ? 'GitLab' : 'GitHub',
      url: release.gitlab ? gitlabRoot(repository) + release.tag_name : editions[repository] ? `https://github.com/${owner}/${repository}#readme` : `https://github.com/${owner}/${repository}/releases/tag/${release.tag_name}`
    };
  }

  async function githubJson(path) {
    const response = await fetch(path, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-cache',
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    return response.json();
  }

  // Convierte las publicaciones de GitLab al formato que ya usa el portal.
  async function gitlabReleases(repository) {
    if (!gitlabRepositories.has(repository)) return [];
    const response = await fetch(`https://gitlab.com/api/v4/projects/${owner}%2F${repository}/releases?per_page=20`, {
      cache: 'no-cache', credentials: 'omit', signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(`GitLab HTTP ${response.status}`);
    const records = await response.json();
    if (!Array.isArray(records)) throw new Error('Respuesta de GitLab inválida');
    return records.map(release => ({
      gitlab: true, tag_name: release.tag_name, draft: false, prerelease: Boolean(release.upcoming_release),
      published_at: release.released_at, body: release.description,
      assets: (release.assets?.links ?? []).map(link => ({
        name: link.name, state: 'uploaded', browser_download_url: link.direct_asset_url
      }))
    }));
  }

  // Historial de los dos sitios, sin repetir versiones. Basta con que responda uno.
  async function allReleases(repository, limit) {
    const settled = await Promise.allSettled([
      gitlabReleases(repository),
      publishedIndex(repository).catch(() => githubJson(releasesUrl(repository) + '?per_page=' + limit))
    ]);
    if (settled[1].status === 'rejected' && !settled[0].value?.length) throw settled[1].reason;
    const byTag = new Map();
    for (const result of settled) {
      if (result.status !== 'fulfilled') continue;
      for (const record of result.value) {
        const known = byTag.get(record.tag_name);
        const count = item => Object.keys(completeRelease(item, repository)?.installers ?? {}).length;
        if (!known || count(record) > count(known)) byTag.set(record.tag_name, record);
      }
    }
    return [...byTag.values()];
  }

  function releasesUrl(repository) {
    return `https://api.github.com/repos/${owner}/${repository}/releases`;
  }

  async function publishedIndex(repository, strict=false) {
    const slug = owner + '/' + repository;
    if (editions[repository]) {
      const feed = ['PY','creaciones'].includes(repository)
        ? 'https://creaciones.widelemon6.chatgpt.site/indices/'+repository+'.json'
        : 'https://raw.githubusercontent.com/'+slug+'/main/descargas/catalogo.json';
      try {
        const response = await fetch(feed, {signal:AbortSignal.timeout(6000),cache:'no-store',credentials:'same-origin'});
        if (!response.ok) throw Error('Índice no disponible');
        const index = await response.json();
        if (index.schema===1 && index.repository===slug && Array.isArray(index.releases) && index.releases.length) {
          return index.releases;
        }
      } catch (_) { /* Offline edition packaged with the app. */ }
      if(strict)throw Error('Sin índice remoto');
      return editions[repository];
    }
    const url = `https://raw.githubusercontent.com/${slug}/creaciones-releases/releases.json`;
    const response = await fetch(url + '?m=' + Math.floor(Date.now() / interval), {
      cache: 'no-cache',
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Índice de descargas no disponible');
    const index = await response.json();
    if (index.schema !== 1 || index.repository !== slug || !Array.isArray(index.releases)) {
      throw new Error('Índice de descargas inválido');
    }
    return index.releases;
  }

  function selectInstallers(records, repository) {
    const releases = records.map(release => completeRelease(release, repository)).filter(Boolean)
      .sort((a, b) => compareVersions(b.tag, a.tag));
    const newest = releases[0];
    if (!newest) return null;
    const full = releases.find(release => release.installers.apk && release.installers.exe);
    return full ? (full === newest ? full : { ...full, fallbackFrom: newest.tag }) : { ...newest, incomplete: true };
  }

  async function latestInstallers(repository, minimum) {
    const cacheKey='creaciones.verified.v2.'+repository;
    const publicRepo=!['PY','creaciones'].includes(repository);
    // GitLab va primero: a igual versión se usan sus descargas.
    const sources=[gitlabReleases(repository),publishedIndex(repository,true)];
    if(publicRepo)sources.push(githubJson(releasesUrl(repository)+'/latest').then(r=>[r]));
    const settled=await Promise.allSettled(sources);
    const candidates=[];
    const add=(record,online)=>{
      const release=completeRelease(record,repository);
      if(!release||compareVersions(release.tag,minimum)<0)return;
      if(!Object.keys(installerLabels).filter(type=>permitted(repository,type)).every(type=>release.installers[type]))return;
      const root=record.gitlab?gitlabRoot(repository)+release.tag+'/downloads/':'https://github.com/'+owner+'/'+repository+'/releases/download/'+release.tag+'/';
      if(!Object.values(release.installers).every(item=>item.url.startsWith(root)))return;
      candidates.push({release,record,online});
    };
    for(const result of settled)if(result.status==='fulfilled')for(const r of result.value)add(r,true);
    try{add(JSON.parse(localStorage.getItem(cacheKey)),false)}catch{}
    candidates.sort((a,b)=>compareVersions(b.release.tag,a.release.tag));
    const latest=candidates[0];
    if(!latest)throw Error('Sin publicación verificada');
    if(latest.online)try{localStorage.setItem(cacheKey,JSON.stringify(latest.record))}catch{}
    return {...latest.release,offline:!latest.online};
  }

  function updateCard(card, release) {
    for (const platform of card.querySelectorAll('[data-extension]')) {
      const installer = release.installers[platform.dataset.extension];
      platform.hidden = !installer;
      if (!installer) continue;
      const link = platform.querySelector('.download-link');
      link.href = installer.url;
      link.setAttribute('aria-label', `Descargar ${installer.name}`);
    }
    card.querySelector('[data-release-version]').textContent = release.tag;
    const date = card.querySelector('[data-release-date]');
    date.dateTime = release.date.toISOString();
    date.textContent = formatDate.format(release.date);
    const details = card.querySelector('[data-release-details]');
    details.href = release.url;
    details.textContent = 'Ver publicación en ' + release.source;
    const check = card.querySelector('[data-download-check]');
    check.hidden = !release.parallelAndroid && !release.fallbackFrom && !release.incomplete;
    if (release.parallelAndroid) {
      check.textContent = 'Android se instala en paralelo. Conserva la instalación anterior para acceder a sus datos locales.';
    } else {
      check.textContent = release.fallbackFrom
        ? `${release.fallbackFrom} tiene instaladores sin publicar. Mostramos la última versión con todas las descargas.`
        : 'Solo se muestran los instaladores confirmados como disponibles.';
    }
  }

  function notesFromBody(body) {
    const sections = body.split(/\r?\n(?=#{1,6}\s)/);
    const changes = sections.find(section => /^#{1,6}\s+(?:qu[eé] cambi[oó]|novedades|what'?s changed)\s*(?:\r?\n|$)/i.test(section));
    const content = changes || sections.filter(section => !/^#{1,6}\s+(?:descargas|comprobar la descarga)\s*(?:\r?\n|$)/i.test(section)).join('\n');
    return content.split(/\r?\n/).map(line => line.trim())
      .filter(line => line && !/^(?:#|```|\*\*Full Changelog|Full Changelog|El APK principal conserva)/i.test(line))
      .map(line => line.replace(/^(?:[-*]|\d+[.)])\s+/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, ''))
      .filter(Boolean).slice(0, 3);
  }

  function previousReleaseTag(release) {
    return /compare\/(v\d+\.\d+\.\d+)\.\.\./.exec(release.body)?.[1];
  }

  async function releaseNotes(repository, release) {
    const notes = notesFromBody(release.body);
    const previous = previousReleaseTag(release);
    if (notes.length || !previous) return notes;
    try {
      const comparison = await githubJson(`https://api.github.com/repos/${owner}/${repository}/compare/${previous}...${release.tag}?per_page=20`);
      return (comparison.commits ?? []).slice(-3).reverse().map(entry => entry.commit.message.split('\n')[0]);
    } catch (_) {
      return notes;
    }
  }

  async function updateNotes(card, release, retainCurrentNotes) {
    const list = card.querySelector('[data-release-notes]');
    const notes = retainCurrentNotes ? notesFromBody(release.body) : await releaseNotes(card.dataset.repository, release);
    if (retainCurrentNotes && !notes.length) return;
    list.replaceChildren(...(notes.length ? notes : ['Consulta los cambios en la publicación.']).map(note => {
      const item = document.createElement('li');
      item.textContent = note;
      return item;
    }));
  }

  function filterHistory(card) {
    const search = card.querySelector('[data-history-filter] input').value.trim().toLowerCase();
    const entries = [...card.querySelectorAll('[data-history-tag]')];
    for (const entry of entries) entry.hidden = !entry.dataset.historyTag.includes(search);
    card.querySelector('[data-history-empty]').hidden = !entries.length || entries.some(entry => !entry.hidden);
  }

  function addCopyButtons(card) {
    const feedback = document.createElement('p');
    feedback.className = 'copy-feedback muted';
    feedback.setAttribute('role', 'status');
    card.querySelector('.release-downloads').after(feedback);
    for (const platform of card.querySelectorAll('[data-extension]')) {
      const link = platform.querySelector('.download-link');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-download';
      button.textContent = 'Copiar enlace';
      button.setAttribute('aria-label', 'Copiar enlace del ' + installerLabels[platform.dataset.extension]);
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(link.href);
          feedback.textContent = 'Enlace copiado · ' + installerLabels[platform.dataset.extension];
        } catch (_) {
          feedback.textContent = 'Copia el enlace del instalador: ';
          const field = document.createElement('input');
          field.setAttribute('aria-label', 'Enlace del instalador');
          field.value = link.href;
          field.readOnly = true;
          feedback.append(field);
          field.focus();
          field.select();
        }
      });
      platform.append(button);
    }
  }

  async function loadHistory(card) {
    const host = card.querySelector('[data-release-history]');
    if (host.dataset.loading || host.dataset.loaded) return;
    host.dataset.loading = 'true';
    host.textContent = 'Cargando versiones…';
    try {
      const repository = card.dataset.repository;
      const records = await allReleases(repository, 20);
      const releases = records
        .map(release => completeRelease(release, repository)).filter(Boolean)
        .filter(release => compareVersions(release.tag, available.get(repository).tag) < 0)
        .sort((a, b) => compareVersions(b.tag, a.tag)).slice(0, 8);
      host.replaceChildren(...releases.map(release => {
        const item = document.createElement('div');
        item.className = 'history-release';
        item.dataset.historyTag = release.tag;
        const title = document.createElement('strong');
        title.textContent = `${release.tag} · ${formatDate.format(release.date)}`;
        const note = document.createElement('p');
        note.textContent = notesFromBody(release.body)[0] || 'Consulta los cambios en la publicación.';
        const links = document.createElement('div');
        links.className = 'history-links';
        const entries = Object.entries(release.installers).map(([type, installer]) => [installerLabels[type], installer.url]);
        for (const [label, url] of [...entries, ['Ver cambios', release.url]]) {
          const link = document.createElement('a');
          link.textContent = label;
          link.href = url;
          links.append(link);
        }
        item.append(title, note, links);
        return item;
      }));
      if (!releases.length) host.textContent = 'No hay versiones anteriores disponibles.';
      card.querySelector('[data-history-filter]').hidden = releases.length === 0;
      filterHistory(card);
      host.dataset.loaded = 'true';
    } catch (_) {
      host.textContent = 'El historial no está disponible. Puedes consultarlo en la página del proyecto.';
    } finally {
      delete host.dataset.loading;
    }
  }

  async function showVersionChanges(card, panel, from, to) {
    const repository = card.dataset.repository;
    const request = from + ':' + to;
    panel.dataset.comparison = request;
    panel.hidden = false;
    panel.textContent = 'Consultando los cambios…';
    try {
      const records = await allReleases(repository, 30);
      const versions = records.map(record => completeRelease(record, repository)).filter(Boolean)
        .filter(release => compareVersions(release.tag, from) > 0 && compareVersions(release.tag, to) <= 0)
        .sort((a, b) => compareVersions(b.tag, a.tag));
      const notesByVersion = await Promise.all(versions.slice(0, 3).map(release => releaseNotes(repository, release)));
      if (panel.dataset.comparison !== request) return;
      const list = document.createElement('ul');
      for (const [index, release] of versions.entries()) {
        const row = document.createElement('li');
        const link = document.createElement('a');
        const previous = previousReleaseTag(release);
        link.href = previous
          ? `https://github.com/${owner}/${repository}/compare/${previous}...${release.tag}` : release.url;
        link.textContent = release.tag + ' · ' + formatDate.format(release.date);
        row.append(link);
        const notes = notesByVersion[index] || notesFromBody(release.body);
        const description = document.createElement('p');
        description.textContent = notes.length ? notes.join(' ') : 'Ver los cambios en la publicación.';
        row.append(description);
        list.append(row);
      }
      panel.replaceChildren(versions.length ? list : 'No hay notas publicadas para ese intervalo.');
    } catch (_) {
      if (panel.dataset.comparison === request) panel.textContent = 'No se pudieron consultar los cambios. Inténtalo de nuevo.';
    }
  }

  function updateApkQr(card, release) {
    const figure = card.querySelector('[data-apk-qr]');
    if (!figure) return;
    const apk = release.installers.apk;
    if (!apk) {
      figure.hidden = true;
      return;
    }
    figure.querySelector('a').href = apk.url;
    if (figure.dataset.url === apk.url) {
      figure.dataset.url = apk.url;
      figure.hidden = false;
      return;
    }
    if (typeof qrcode !== 'function') {
      figure.hidden = true;
      return;
    }
    const qr = qrcode(0, 'M');
    qr.addData(apk.url, 'Byte');
    qr.make();
    figure.querySelector('img').src = qr.createDataURL(5, 20);
    figure.querySelector('figcaption span').textContent = release.tag;
    figure.dataset.version = release.tag;
    figure.dataset.url = apk.url;
    figure.hidden = false;
  }

  function setUpInstalledVersion(card) {
    const details = card.querySelector('.installed-version');
    const form = details.querySelector('form');
    const installer = form.elements.installer;
    const version = form.elements.version;
    const message = form.querySelector('[data-version-status]');
    const download = form.querySelector('[data-version-update]');
    const clear = form.querySelector('[data-clear-installed]');
    const compare = form.querySelector('[data-compare-versions]');
    const changes = form.querySelector('[data-version-changes]');
    const key = 'ivory37.installed.' + card.dataset.repository;
    const saved = new Map();
    installedVersions.set(card.dataset.repository, saved);
    for (const option of installer.options) {
      try {
        const previous = localStorage.getItem(key + '.' + option.value);
        if (versionParts(previous)) saved.set(option.value, previous);
      } catch (_) { break; }
    }

    function renderInstalled() {
      const installed = saved.get(installer.value);
      const release = available.get(card.dataset.repository);
      clear.hidden = !installed;
      download.hidden = true;
      compare.hidden = !installed || compareVersions(installed, release.tag) >= 0;
      if (changes.dataset.comparison !== installed + ':' + release.tag) {
        delete changes.dataset.comparison;
        changes.hidden = true;
      }
      if (!installed) {
        message.textContent = 'Introduce la versión que ves en tu app.';
        return;
      }
      const comparison = compareVersions(installed, release.tag);
      if (comparison < 0) {
        message.textContent = `Hay una actualización · tienes ${installed} y está disponible ${release.tag}.`;
        const asset = release.installers[installer.value];
        if (asset) {
          download.href = asset.url;
          download.textContent = 'Descargar ' + installerLabels[installer.value] + ' · ' + release.tag;
          download.hidden = false;
        } else {
          message.textContent += ' Esta publicación no incluye el instalador de la variante elegida.';
        }
      } else if (comparison === 0) {
        message.textContent = (release.date ? 'Estás al día' : 'Coincide con la última versión conocida') + ' · ' + installed + '.';
      } else {
        message.textContent = `Tu versión guardada (${installed}) es posterior a ${release.tag}. Comprueba el número en tu app.`;
      }
    }

    function syncInput() {
      version.value = saved.get(installer.value) || '';
      version.setCustomValidity('');
      renderInstalled();
    }

    installer.addEventListener('change', () => {
      delete changes.dataset.comparison;
      syncInput();
      renderLastDownload(card);
    });
    compare.addEventListener('click', () => {
      const installed = saved.get(installer.value);
      const release = available.get(card.dataset.repository);
      if (installed && compareVersions(installed, release.tag) < 0) showVersionChanges(card, changes, installed, release.tag);
    });
    version.addEventListener('input', () => version.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const parts = versionParts(version.value.trim());
      if (!parts || !parts.every(Number.isSafeInteger)) {
        version.setCustomValidity('Escribe tres números separados por puntos, tal como aparecen en tu app.');
        version.reportValidity();
        return;
      }
      saveInstalled(installer.value, 'v' + parts.join('.'));
    });

    function saveInstalled(type, tag) {
      installer.value = type;
      saved.set(type, tag);
      syncInput();
      renderPendingUpdates();
      renderLastDownload(card);
      try { localStorage.setItem(key + '.' + type, tag); }
      catch (_) { message.textContent += ' Solo se recordará mientras esta página esté abierta.'; }
    }
    clear.addEventListener('click', () => {
      saved.delete(installer.value);
      renderPendingUpdates();
      renderLastDownload(card);
      try { localStorage.removeItem(key + '.' + installer.value); } catch (_) { /* The current page still forgets it. */ }
      syncInput();
      version.focus();
    });
    if (saved.size) {
      installer.value = saved.keys().next().value;
      details.open = true;
    }
    syncInput();
    details.hidden = false;
    function selectInstaller(type) {
      if (!type || installer.value === type) return;
      installer.value = type;
      syncInput();
    }
    return { renderInstalled, saveInstalled, selectInstaller };
  }

  function receiptVersion(card) {
    const repository = card.dataset.repository;
    const platform = card.closest('.downloads').dataset.platform;
    const selected = card.querySelector('.installed-version select').value;
    const type = platformTypes[platform] || (platform === 'linux' && !linuxTypes.includes(selected) ? 'deb' : selected);
    const release = available.get(repository);
    const last = lastDownload(repository, type);
    const installed = installedVersions.get(repository).get(type);
    const unconfirmed = last && (!installed || compareVersions(installed, last.tag) < 0);
    const tag = unconfirmed ? last.tag : release.installers[type] ? release.tag : '';
    return { type, release, last, tag };
  }

  function renderLastDownload(card) {
    const repository = card.dataset.repository;
    const receipt = card.querySelector('[data-download-receipt]');
    const { type, release, last, tag } = receiptVersion(card);
    const button = receipt.querySelector('button');
    const installed = installedVersions.get(repository).get(type);
    const label = installerLabels[type];
    receipt.querySelector('[data-version-available]').textContent = release.installers[type] ? release.tag + ' · ' + label : '—';
    receipt.querySelector('[data-version-downloaded]').textContent = last ? last.tag + ' · ' + label : '—';
    receipt.querySelector('[data-version-installed]').textContent = installed ? installed + ' · ' + label : 'Sin confirmar';
    button.hidden = !tag || Boolean(installed && compareVersions(installed, tag) >= 0);
    button.textContent = 'Ya la instalé' + (tag ? ' · ' + tag : '');
    button.setAttribute('aria-label', button.textContent + ' · ' + label);
  }

  function rememberLatestDownload(event) {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    for (const card of cards) {
      const repository = card.dataset.repository;
      const release = available.get(repository);
      const installer = Object.entries(release.installers).find(([, asset]) => asset.url === link.href);
      if (!installer) continue;
      const last = { tag: release.tag, type: installer[0] };
      const key = lastDownloadKey(repository, last.type);
      lastDownloads.set(key, last);
      try { localStorage.setItem(key, JSON.stringify(last)); } catch (_) { /* Still shown on this page. */ }
      if (!platformTypes[card.closest('.downloads').dataset.platform]) versionViews.get(repository).selectInstaller(last.type);
      renderLastDownload(card);
      return;
    }
  }

  function renderPendingUpdates() {
    const panel = document.querySelector('.updates-overview');
    const list = panel.querySelector('[data-updates-list]');
    const entries = [];
    for (const card of cards) {
      const repository = card.dataset.repository;
      const release = available.get(repository);
      for (const [type, installed] of installedVersions.get(repository)) {
        if (compareVersions(installed, release.tag) >= 0) continue;
        const row = document.createElement('li');
        const description = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = card.querySelector('h2').textContent;
        const version = document.createElement('span');
        version.textContent = `${installerLabels[type]} · ${installed} a ${release.tag}`;
        description.append(title, version);
        row.append(description);
        const installer = release.installers[type];
        if (installer) {
          const link = document.createElement('a');
          link.className = 'manage-link';
          link.href = installer.url;
          link.textContent = 'Descargar ' + release.tag;
          link.setAttribute('aria-label', `Descargar ${title.textContent} ${release.tag} · ${installerLabels[type]}`);
          row.append(link);
        } else {
          const unavailable = document.createElement('span');
          unavailable.textContent = 'Instalador de esta variante pendiente';
          row.append(unavailable);
        }
        entries.push(row);
      }
    }
    list.replaceChildren(...entries);
    panel.hidden = entries.length === 0;
    panel.querySelector('h2').textContent = entries.length === 1
      ? '1 actualización pendiente'
      : `${entries.length} actualizaciones pendientes`;
  }

  function renderSummary() {
    const panel = document.querySelector('[data-live-release]');
    const release = panel && available.get(panel.dataset.liveRelease);
    if (!release) return;
    panel.querySelector('[data-live-version]').textContent = release.tag;
    for (const link of panel.querySelectorAll('[data-live-extension]')) {
      const installer = release.installers[link.dataset.liveExtension];
      link.hidden = !installer;
      if (installer) link.href = installer.url;
    }
    panel.hidden = false;
  }

  function publicationStatus(run, jobs = []) {
    if (run.status === 'completed') {
      if (run.conclusion === 'success') return 'Instaladores publicados. Comprobando las descargas.';
      if (run.conclusion === 'cancelled') return 'Publicación cancelada.';
      return 'La publicación no terminó correctamente.';
    }
    if (jobs.some(job => job.name === 'publish' && job.status === 'in_progress')) {
      return 'Publicando instaladores.';
    }
    if (jobs.some(job => job.status === 'in_progress' && job.steps?.some(step =>
      step.status === 'in_progress' && /verificar|comprobar/i.test(step.name)))) {
      return 'Comprobando o preparando instaladores.';
    }
    if (['queued', 'requested', 'pending', 'waiting'].includes(run.status)) {
      return 'Publicación en cola.';
    }
    return 'Compilando instaladores.';
  }

  async function refreshPublication(card) {
    if (editions[card.dataset.repository]) return;
    const repository = card.dataset.repository;
    const root = `https://api.github.com/repos/${owner}/${repository}/actions`;
    const panel = card.querySelector('[data-publication]');
    const label = panel.querySelector('[role="status"]');
    const link = panel.querySelector('a');
    try {
      const { workflow_runs: runs } = await githubJson(root + '/workflows/publish-release.yml/runs?event=push&per_page=10');
      const published = available.get(repository).tag;
      const run = runs.filter(entry => /^v\d+\.\d+\.\d+$/.test(entry.head_branch) && Number.isSafeInteger(entry.id))
        .sort((a, b) => compareVersions(b.head_branch, a.head_branch) || b.id - a.id)[0];
      if (!run || compareVersions(run.head_branch, published) <= 0) {
        panel.dataset.state = 'ready';
        label.textContent = available.get(repository).incomplete ? `${published} · Descargas incompletas.` : `${published} · Lista para descargar.`;
        link.href = available.get(repository).url;
      } else {
        let jobs = [];
        if (run.status === 'in_progress') {
          try { ({ jobs } = await githubJson(root + '/runs/' + run.id + '/jobs')); } catch (_) { /* Use the workflow status. */ }
        }
        panel.dataset.state = run.status === 'completed' && run.conclusion !== 'success' ? 'failed' : 'pending';
        label.textContent = `${run.head_branch} · ${publicationStatus(run, jobs)} Puedes descargar ${published}.`;
        link.href = `https://github.com/${owner}/${repository}/actions/runs/${run.id}`;
      }
      link.hidden = false;
    } catch (_) {
      panel.dataset.state = 'unknown';
      label.textContent = 'Estado de publicación sin confirmar.';
      link.href = `https://github.com/${owner}/${repository}/actions/workflows/publish-release.yml`;
      link.hidden = false;
    }
    panel.hidden = false;
  }

  async function refreshReleases(announce = false) {
    if (checking) return;
    checking = true;
    lastCheck = Date.now();
    refresh.disabled = true;
    if (announce) status.textContent = 'Consultando GitLab y GitHub…';
    const results = await Promise.allSettled(cards.map(async card => {
      const repository = card.dataset.repository;
      const current = available.get(repository);
      const next = await latestInstallers(repository, current.tag, card.dataset.parallelRelease);
      if (!next) throw new Error('No hay publicación completa');
      if (!next.incomplete && !next.fallbackFrom) {
        window.dispatchEvent(new CustomEvent('creaciones:release-ready', {
          detail: { repository, tag: next.tag, name: card.querySelector('h2').textContent }
        }));
      }
      const sameVersion = next.tag === current.tag;
      if (sameVersion) {
        next.installers = Object.fromEntries(Object.entries({ ...current.installers, ...next.installers }).filter(([type])=>permitted(repository,type)));
      }
      available.set(repository, next);
      if (!sameVersion && !next.incomplete && !next.fallbackFrom) {
        const publication = card.querySelector('[data-publication]');
        publication.dataset.state = 'ready';
        publication.querySelector('[role="status"]').textContent = `${next.tag} · Lista para descargar.`;
        const link = publication.querySelector('a');
        link.href = next.url;
        link.hidden = false;
        publication.hidden = false;
      }
      updateCard(card, next);
      card.dataset.offline=String(next.offline);
      updateApkQr(card, next);
      renderLastDownload(card);
      versionViews.get(repository).renderInstalled();
      if (!sameVersion || !current.date) await updateNotes(card, next, sameVersion);
      if (!sameVersion) {
        const history = card.querySelector('.release-history');
        delete history.querySelector('[data-release-history]').dataset.loaded;
        if (history.open) loadHistory(card);
      }
    }));
    renderSummary();
    renderPendingUpdates();
    if (announce || Date.now() - lastPublicationCheck >= publicationInterval) {
      lastPublicationCheck = Date.now();
      await Promise.all(cards.map(refreshPublication));
    }
    const stale=cards.filter((card,i)=>results[i].status==='rejected'||card.dataset.offline==='true');
    status.textContent=stale.length
      ? 'Sin confirmar en línea · '+stale.map(c=>c.querySelector('h2').textContent).join(', ')+'. Se conservan las descargas guardadas.'
      : 'Las '+cards.length+' aplicaciones están al día. Última comprobación '+new Date().toLocaleTimeString('es-ES');
    refresh.disabled = false;
    checking = false;
  }

  for (const card of cards) {
    const installers = {};
    for (const platform of card.querySelectorAll('[data-extension]')) {
      const link = platform.querySelector('.download-link');
      if (!link.hasAttribute('href')) continue;
      installers[platform.dataset.extension] = { url: link.href, name: new URL(link.href).pathname.split('/').pop() };
    }
    const release = {
      tag: 'v' + card.dataset.minimumVersion,
      installers,
      url: card.querySelector('[data-release-details]').href
    };
    available.set(card.dataset.repository, release);
    updateApkQr(card, release);
    const history = card.querySelector('.release-history');
    history.querySelector('input').addEventListener('input', () => filterHistory(card));
    addCopyButtons(card);
    versionViews.set(card.dataset.repository, setUpInstalledVersion(card));
    const repository = card.dataset.repository;
    for (const type of Object.keys(installerLabels).filter(type=>permitted(repository,type))) {
      try {
        const key = lastDownloadKey(repository, type);
        const previous = JSON.parse(localStorage.getItem(key) || localStorage.getItem(lastDownloadKey(repository)));
        if (previous?.type === type && versionParts(previous.tag)) lastDownloads.set(key, previous);
      } catch (_) { /* An unreadable record can be replaced by the next download. */ }
    }
    card.querySelector('[data-download-receipt] button').addEventListener('click', () => {
      const { type, tag } = receiptVersion(card);
      if (!tag) return;
      card.querySelector('.installed-version').open = true;
      versionViews.get(repository).saveInstalled(type, tag);
    });
    renderLastDownload(card);
    history.addEventListener('toggle', () => {
      if (history.open) loadHistory(card);
    });
  }
  const platformPicker = document.querySelector('.platform-picker');
  const downloads = platformPicker.closest('.downloads');
  const platformChoices = [...platformPicker.querySelectorAll('input[type="radio"]')];
  const preferenceKey = 'ivory37.download-platform';
  try {
    const preference = platformChoices.find(choice => choice.value === localStorage.getItem(preferenceKey));
    if (preference) preference.checked = true;
  } catch (_) { /* The selector remains usable without storage. */ }
  function showPlatform(value) {
    downloads.dataset.platform = value;
    for (const card of cards) {
      const selected = card.querySelector('.installed-version select').value;
      const type = value === 'linux' && !linuxTypes.includes(selected) ? 'deb' : platformTypes[value];
      versionViews.get(card.dataset.repository).selectInstaller(type);
      renderLastDownload(card);
    }
  }
  showPlatform(platformChoices.find(choice => choice.checked).value);
  platformPicker.addEventListener('change', event => {
    showPlatform(event.target.value);
    try { localStorage.setItem(preferenceKey, event.target.value); } catch (_) { /* Optional persistence. */ }
  });
  platformPicker.hidden = false;

  window.IVORY37Releases = { renderSummary };
  refresh.hidden = false;
  refresh.addEventListener('click', () => refreshReleases(true));
  const refreshIfDue = () => {
    if ((!document.hidden || window.creacionesDesktop) && Date.now() - lastCheck >= interval) refreshReleases();
  };
  document.addEventListener('visibilitychange', refreshIfDue);
  window.addEventListener('focus', refreshIfDue);
  window.addEventListener('online', () => refreshReleases());
  setInterval(refreshIfDue, interval);
  renderSummary();
  renderPendingUpdates();
  document.addEventListener('click', rememberLatestDownload);
  document.addEventListener('auxclick', rememberLatestDownload);
  refreshReleases(true);
})();
