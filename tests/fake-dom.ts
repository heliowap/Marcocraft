// O mínimo de DOM para testar em Node quem só ouve eventos e lê `data-*` dos slots.

import { vi } from 'vitest';

export class FakeElement extends EventTarget {
  dataset: Record<string, string> = {};
  className = '';
  tabIndex = -1;
  textContent = '';
  isConnected = true;
  children: FakeElement[] = [];
  parent: FakeElement | null = null;
  attributes = new Map<string, string>();
  style = { setProperty() {} };
  box = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  setAttribute(name: string, value: string): void { this.attributes.set(name, value); }
  append(...nodes: FakeElement[]): void { for (const node of nodes) { node.parent = this; this.children.push(node); } }
  replaceChildren(...nodes: FakeElement[]): void { this.children = []; this.append(...nodes); }
  remove(): void {
    if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this);
    this.parent = null;
  }
  contains(el: unknown): boolean { return el === this || this.children.some(c => c.contains(el)); }
  /** Só os seletores que os gestos usam: `[data-region]` e `[data-outside]`. */
  closest(selector: string): FakeElement | null {
    const key = selector.match(/^\[data-(region|outside)\]$/)?.[1];
    return key ? key in this.dataset ? this : this.parent?.closest(selector) ?? null : null;
  }
  querySelectorAll(): FakeElement[] {
    return this.children.flatMap(c => ['region' in c.dataset ? [c] : [], c.querySelectorAll()].flat());
  }
  getBoundingClientRect() { return this.box; }
  getClientRects() { return [this.box]; }
  blur(): void {}
}

/** Instala `window`, `document` e os construtores; `under` é o elemento sob o ponteiro. */
export function fakeDom() {
  const window = Object.assign(new EventTarget(), {
    setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
    clearTimeout: (timer: number) => clearTimeout(timer),
  });
  const document = Object.assign(new EventTarget(), {
    under: null as FakeElement | null,
    hidden: false,
    activeElement: null as FakeElement | null,
    elementFromPoint: () => document.under,
    createElement: () => new FakeElement(),
  });
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('Element', FakeElement);
  vi.stubGlobal('HTMLElement', FakeElement);

  /** Dispara em `target`, sobe pelos pais e termina em `window`, como no navegador. */
  function fire(target: FakeElement | EventTarget, type: string, props: object = {}): void {
    const path = [];
    for (let el = target instanceof FakeElement ? target : null; el; el = el.parent) path.push(el);
    for (const at of [...path, ...target === document ? [document] : [], window]) {
      const event = new Event(type, { cancelable: true });
      for (const [key, value] of Object.entries({ ...props, target })) Object.defineProperty(event, key, { value });
      at.dispatchEvent(event);
    }
  }
  return { window, document, fire };
}
