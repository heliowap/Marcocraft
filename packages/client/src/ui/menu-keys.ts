// Navegação por teclado dentro de um menu, como no Java: setas levam o foco ao controle vizinho e Tab dá a volta.

const FOCUSABLE = 'button:enabled, input:enabled, select:enabled, a[href], [tabindex="0"]';

export function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null);
}

type Side = 'left' | 'right' | 'top' | 'bottom';
/** Para cada seta: borda de saída, borda de chegada e sentido no eixo. */
const ARROWS: Record<string, [from: Side, to: Side, sign: 1 | -1]> = {
  ArrowUp: ['top', 'bottom', -1], ArrowDown: ['bottom', 'top', 1],
  ArrowLeft: ['left', 'right', -1], ArrowRight: ['right', 'left', 1],
};

function neighbour(root: HTMLElement, current: HTMLElement, key: string): HTMLElement | undefined {
  const [from, to, sign] = ARROWS[key];
  const here = current.getBoundingClientRect();
  const vertical = from === 'top' || from === 'bottom';
  let best: HTMLElement | undefined, bestCost = Infinity;
  for (const el of focusables(root)) {
    if (el === current) continue;
    const box = el.getBoundingClientRect();
    const ahead = (box[to] - here[from]) * sign;
    if (ahead < -1) continue;
    const aside = vertical
      ? Math.max(0, box.left - here.right, here.left - box.right) * 2 + Math.abs(box.left + box.width / 2 - here.left - here.width / 2) / 100
      : Math.max(0, box.top - here.bottom, here.top - box.bottom) * 20;
    if (ahead + aside < bestCost) { best = el; bestCost = ahead + aside; }
  }
  return best;
}

/** Vale para o que estiver dentro de `root`, inclusive telas colocadas depois. */
export function installMenuKeys(root: HTMLElement): void {
  root.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
    const current = e.target as HTMLElement;
    if (e.key === 'Tab') {
      const all = focusables(root);
      const edge = e.shiftKey ? all[0] : all.at(-1);
      if (current !== edge && all.includes(current)) return;
      e.preventDefault();
      (e.shiftKey ? all.at(-1) : all[0])?.focus();
      return;
    }
    if (!(e.key in ARROWS)) return;
    const sideways = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
    // Nos campos e controles deslizantes, esquerda e direita mexem no valor.
    if (sideways && current instanceof HTMLInputElement) return;
    e.preventDefault();
    (focusables(root).includes(current) ? neighbour(root, current, e.key) : focusables(root)[0])?.focus();
  });
}
