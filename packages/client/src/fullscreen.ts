interface WebKitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?(): void | Promise<void>;
}

interface WebKitElement extends HTMLElement {
  webkitRequestFullscreen?(): void | Promise<void>;
}

let control: HTMLElement | undefined;
let refreshControl: (() => void) | undefined;

export function fullscreenControl(): HTMLElement {
  if (control) {
    refreshControl?.();
    return control;
  }

  const doc: WebKitDocument = document;
  const target: WebKitElement = doc.documentElement;
  control = doc.createElement('div');
  control.style.cssText = 'display:grid;gap:4px;';
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'px';
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  status.style.cssText = 'color:#f5dfaa;font-size:13px;';
  control.append(button, status);

  const isFullscreen = () => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
  const request = (doc.fullscreenEnabled !== false && target.requestFullscreen?.bind(target)) ||
    (doc.webkitFullscreenEnabled !== false && target.webkitRequestFullscreen?.bind(target));
  const exit = doc.exitFullscreen?.bind(doc) ?? doc.webkitExitFullscreen?.bind(doc);
  refreshControl = () => {
    const active = isFullscreen();
    button.textContent = active ? 'Sair da tela cheia' : 'Tela cheia';
    button.setAttribute('aria-pressed', String(active));
    button.disabled = active ? !exit : !request;
    status.hidden = !button.disabled;
    status.textContent = button.disabled ? 'Tela cheia indisponível neste navegador.' : '';
  };

  button.addEventListener('click', async () => {
    const active = isFullscreen();
    const toggle = active ? exit : request;
    if (!toggle) return;
    try {
      await toggle();
      refreshControl?.();
    } catch {
      status.hidden = false;
      status.textContent = active ? 'Não foi possível sair da tela cheia.' : 'Não foi possível ativar a tela cheia.';
    }
  });
  doc.addEventListener('fullscreenchange', refreshControl);
  doc.addEventListener('webkitfullscreenchange', refreshControl);
  refreshControl();
  return control;
}
