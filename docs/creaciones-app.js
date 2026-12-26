(() => {
  const install = document.getElementById('creaciones-install');
  const alerts = document.getElementById('creaciones-alerts');
  const status = document.getElementById('creaciones-app-status');
  const key = 'creaciones.alerts.enabled';
  const desktop = window.creacionesDesktop;
  let prompt;
  let registration;
  const pending = new Set();
  const lastReady = new Map();
  const download = new URLSearchParams(location.search).get('descarga');
  if (download) {
    window.addEventListener('load', () => {
      Array.from(document.querySelectorAll('.app-card')).find(card =>
        card.dataset.repository === download
      )?.scrollIntoView();
    }, { once: true });
  }
  const read = name => {
    try { return localStorage.getItem(name); } catch { return null; }
  };
  const write = (name, value) => {
    try { localStorage.setItem(name, value); } catch {}
  };
  const enabled = () => read(key) === 'yes' && (desktop || Notification.permission === 'granted');
  const updateLabel = () => {
    alerts.textContent = enabled() ? 'Desactivar avisos' : 'Activar avisos';
  };

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
    install.hidden = false;
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; });
  install.addEventListener('click', async () => {
    if (!prompt) return;
    const request = prompt;
    prompt = null;
    install.hidden = true;
    await request.prompt();
  });

  if ('serviceWorker' in navigator) {
    registration = navigator.serviceWorker.register('./creaciones-sw.js').catch(() => null);
  }
  if (!desktop && (!registration || !('Notification' in window))) {
    status.textContent = 'Este navegador muestra las novedades dentro de Creaciones.';
    return;
  }
  alerts.hidden = false;
  updateLabel();
  if (desktop && enabled()) void desktop.setAlerts(true);
  alerts.addEventListener('click', async () => {
    if (enabled()) {
      if (desktop) await desktop.setAlerts(false);
      write(key, 'no');
      updateLabel();
      status.textContent = 'Avisos desactivados en este dispositivo.';
      return;
    }
    try {
      if (!desktop && await Notification.requestPermission() !== 'granted') {
        status.textContent = 'Puedes permitir las notificaciones desde los ajustes del navegador.';
        return;
      }
      if (!(desktop ? await desktop.setAlerts(true) : await registration)) throw new Error('Avisos sin servicio');
      lastReady.forEach((tag, repository) => write('creaciones.release.' + repository, tag));
      write(key, 'yes');
      updateLabel();
      status.textContent = desktop
        ? 'Avisos activados. Al cerrar la ventana, Creaciones seguirá en la bandeja del sistema.'
        : 'Avisos activados. Creaciones comprueba las descargas mientras está abierta.';
    } catch {
      status.textContent = 'Este navegador no pudo activar los avisos.';
    }
  });

  window.addEventListener('creaciones:release-ready', async ({ detail }) => {
    const { repository, name, tag } = detail;
    lastReady.set(repository, tag);
    if (!enabled()) return;
    const seenKey = 'creaciones.release.' + repository;
    const previous = read(seenKey);
    if (!previous) { write(seenKey, tag); return; }
    const parts = version => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version)?.slice(1).map(Number);
    const currentParts = parts(tag);
    const previousParts = parts(previous);
    const difference = currentParts?.map((part, index) => part - previousParts?.[index]).find(value => value);
    if (!(difference > 0) || pending.has(repository)) return;
    pending.add(repository);
    try {
      if (desktop) {
        if (!await desktop.notify(repository, tag)) return;
      } else {
        if (!await registration) return;
        const worker = await navigator.serviceWorker.ready;
        await worker.showNotification(name + ' ' + tag, {
          body: 'Ya está disponible para descargar en Creaciones.',
          icon: './assets/creaciones-192.png',
          tag: repository + '-' + tag,
          data: { url: new URL('?descarga=' + encodeURIComponent(repository), location.href).href }
        });
      }
      write(seenKey, tag);
    } catch {
      status.textContent = name + ' ' + tag + ' ya está disponible para descargar.';
    } finally {
      pending.delete(repository);
    }
  });
})();
