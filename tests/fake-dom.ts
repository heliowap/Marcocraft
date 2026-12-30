// O mínimo de DOM para testar em Node quem só ouve eventos e lê `data-*` dos slots.
// Também cobre foco, atributos, listas e dimensões o bastante para a Pokédex virtualizada.

import { vi } from 'vitest';

type EventProps = Record<string, unknown>;

function makeEvent(type: string, props: EventProps = {}, bubbles = false): Event {
  const event = new Event(type, { cancelable: true, bubbles });
  for (const [key, value] of Object.entries(props)) Object.defineProperty(event, key, { value });
  return event;
}

export class FakeElement extends EventTarget {
  readonly tagName: string;
  dataset: Record<string, string> = {};
  className = '';
  tabIndex = -1;
  value = '';
  placeholder = '';
  disabled = false;
  hidden = false;
  type = '';
  autocomplete = '';
  spellcheck = true;
  maxLength = -1;
  isConnected = true;
  children: FakeElement[] = [];
  parent: FakeElement | null = null;
  attributes = new Map<string, string>();
  private _text = '';
  private _style = new Map<string, string>();
  style = {
    setProperty: (name: string, value: string) => { this._style.set(name, String(value)); },
    getPropertyValue: (name: string) => this._style.get(name) ?? '',
    removeProperty: (name: string) => { this._style.delete(name); },
  };
  box = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  clientWidth = 0;
  clientHeight = 0;
  scrollWidth = 0;
  scrollHeight = 0;
  scrollTop = 0;
  offsetWidth = 0;
  offsetHeight = 0;
  offsetParent: unknown = {};
  classList = {
    add: (...names: string[]) => {
      const set = new Set(this.className.split(/\s+/).filter(Boolean));
      for (const name of names) set.add(name);
      this.className = [...set].join(' ');
    },
    remove: (...names: string[]) => {
      const set = new Set(this.className.split(/\s+/).filter(Boolean));
      for (const name of names) set.delete(name);
      this.className = [...set].join(' ');
    },
    toggle: (name: string, force?: boolean) => {
      const on = force === undefined ? !this.classList.contains(name) : force;
      if (on) this.classList.add(name); else this.classList.remove(name);
      return on;
    },
    contains: (name: string) => this.className.split(/\s+/).includes(name),
  };

  constructor(readonly tag = 'div') {
    super();
    this.tagName = tag.toLowerCase();
  }

  get textContent(): string {
    return this._text + this.children.map(child => child.textContent).join('');
  }
  set textContent(value: string) {
    this._text = value == null ? '' : String(value);
    for (const child of this.children) { child.parent = null; child.isConnected = false; }
    this.children = [];
  }

  get id(): string { return this.attributes.get('id') ?? ''; }
  set id(value: string) { this.attributes.set('id', String(value)); }

  get childElementCount(): number { return this.children.length; }
  get firstElementChild(): FakeElement | null { return this.children[0] ?? null; }
  get nextElementSibling(): FakeElement | null {
    if (!this.parent) return null;
    const index = this.parent.children.indexOf(this);
    return index < 0 ? null : this.parent.children[index + 1] ?? null;
  }

  setAttribute(name: string, value: string): void { this.attributes.set(name, String(value)); }
  getAttribute(name: string): string | null { return this.attributes.get(name) ?? null; }
  hasAttribute(name: string): boolean { return this.attributes.has(name); }
  removeAttribute(name: string): void { this.attributes.delete(name); }

  append(...nodes: (FakeElement | string)[]): void {
    for (const node of nodes) {
      let child: FakeElement;
      if (typeof node === 'string') {
        child = new FakeElement('#text');
        child.textContent = node;
      } else {
        child = node;
      }
      child.parent = this;
      child.isConnected = true;
      this.children.push(child);
    }
  }
  replaceChildren(...nodes: (FakeElement | string)[]): void {
    for (const child of this.children) {
      child.parent = null;
      child.isConnected = false;
    }
    this._text = '';
    this.children = [];
    this.append(...nodes);
  }
  remove(): void {
    if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this);
    this.parent = null;
    this.isConnected = false;
  }
  contains(el: unknown): boolean {
    return el === this || this.children.some(child => child.contains(el));
  }
  focus(): void {
    const doc = (globalThis as unknown as { document?: FakeDocument }).document;
    if (!doc) return;
    const previous = doc.activeElement;
    if (previous === this) return;
    if (previous) {
      dispatchBubbling(previous, 'focusout', { relatedTarget: this });
      previous.dispatchEvent(makeEvent('blur', { relatedTarget: this }));
    }
    doc.activeElement = this;
    this.dispatchEvent(makeEvent('focus', { relatedTarget: previous }));
    dispatchBubbling(this, 'focusin', { relatedTarget: previous });
  }
  blur(): void {
    const doc = (globalThis as unknown as { document?: FakeDocument }).document;
    if (!doc || doc.activeElement !== this) return;
    dispatchBubbling(this, 'focusout', { relatedTarget: null });
    this.dispatchEvent(makeEvent('blur', { relatedTarget: null }));
    doc.activeElement = null;
  }

  matches(selector: string): boolean {
    return selector.split(',').some(part => matchComplex(this, part.trim()));
  }
  closest(selector: string): FakeElement | null {
    for (let el: FakeElement | null = this; el; el = el.parent) {
      if (el.matches(selector)) return el;
    }
    return null;
  }
  querySelectorAll(selector: string): FakeElement[] {
    const found: FakeElement[] = [];
    const walk = (el: FakeElement) => {
      for (const child of el.children) {
        if (child.tag !== '#text' && child.matches(selector)) found.push(child);
        walk(child);
      }
    };
    walk(this);
    return found;
  }
  querySelector(selector: string): FakeElement | null {
    const walk = (el: FakeElement): FakeElement | null => {
      for (const child of el.children) {
        if (child.tag !== '#text' && child.matches(selector)) return child;
        const nested = walk(child);
        if (nested) return nested;
      }
      return null;
    };
    return walk(this);
  }

  attribute(name: string): string | undefined {
    if (name.startsWith('data-')) {
      const key = name.slice(5).replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
      if (key in this.dataset) return this.dataset[key];
    }
    if (name === 'id') return this.id || (this.attributes.has('id') ? this.attributes.get('id') : undefined);
    if (name === 'tabindex') {
      if (this.attributes.has('tabindex')) return this.attributes.get('tabindex');
      if (this.tabIndex !== -1) return String(this.tabIndex);
      return undefined;
    }
    if (this.attributes.has(name)) return this.attributes.get(name);
    const direct = (this as unknown as Record<string, unknown>)[name];
    return typeof direct === 'string' && direct !== '' ? direct : undefined;
  }

  getBoundingClientRect() { return this.box; }
  getClientRects() { return [this.box]; }
  scrollIntoView(): void {}
}

interface FakeDocument extends EventTarget {
  activeElement: FakeElement | null;
  createElement(tag?: string): FakeElement;
  createTextNode?(text: string): FakeElement;
  createElementNS?(ns: string, tag: string): FakeElement;
  elementFromPoint(x: number, y: number): FakeElement | null;
  hidden: boolean;
  under: FakeElement | null;
}

function splitSelector(selector: string): string[] {
  const parts: string[] = [];
  let current = '', bracket = 0, quote = '';
  for (const char of selector) {
    if (quote) {
      current += char;
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") {
      quote = char;
      current += char;
    } else if (char === '[') {
      bracket++;
      current += char;
    } else if (char === ']') {
      bracket = Math.max(0, bracket - 1);
      current += char;
    } else if (/\s/.test(char) && bracket === 0) {
      if (current) { parts.push(current); current = ''; }
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function matchComplex(el: FakeElement, selector: string): boolean {
  if (!selector) return false;
  const parts = splitSelector(selector);
  if (!parts.length || !matchCompound(el, parts.at(-1)!)) return false;
  let current: FakeElement | null = el.parent;
  for (let i = parts.length - 2; i >= 0; i--) {
    while (current && !matchCompound(current, parts[i]!)) current = current.parent;
    if (!current) return false;
    current = current.parent;
  }
  return true;
}

function matchCompound(el: FakeElement, selector: string): boolean {
  let rest = selector;
  const tagMatch = /^([a-zA-Z][\w-]*|\*)/.exec(rest);
  if (tagMatch) {
    const tag = tagMatch[1]!.toLowerCase();
    if (tag !== '*' && el.tag !== tag) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length) {
    let match: RegExpExecArray | null;
    if ((match = /^#([\w-]+)/.exec(rest))) {
      if (el.id !== match[1]) return false;
    } else if ((match = /^\.([\w-]+)/.exec(rest))) {
      if (!el.classList.contains(match[1]!)) return false;
    } else if ((match = /^\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]+)))?\]/.exec(rest))) {
      const value = el.attribute(match[1]!);
      if (value === undefined) return false;
      const expected = match[2] ?? match[3] ?? match[4];
      if (expected !== undefined && value !== expected) return false;
    } else if ((match = /^:([\w-]+)(?:\(([^)]*)\))?/.exec(rest))) {
      const pseudo = match[1];
      if (pseudo === 'enabled' && el.disabled) return false;
      else if (pseudo === 'disabled' && !el.disabled) return false;
      else if (pseudo === 'focus' && (globalThis as unknown as { document?: FakeDocument }).document?.activeElement !== el) return false;
    } else {
      return false;
    }
    rest = rest.slice(match[0].length);
  }
  return true;
}

function dispatchBubbling(target: FakeElement, type: string, props: EventProps = {}): void {
  const path: (FakeElement | FakeDocument)[] = [];
  for (let el: FakeElement | null = target; el; el = el.parent) path.push(el);
  const doc = (globalThis as unknown as { document?: FakeDocument }).document;
  if (doc) path.push(doc);
  for (const at of path) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    for (const [key, value] of Object.entries({ ...props, target, currentTarget: at })) {
      Object.defineProperty(event, key, { value });
    }
    at.dispatchEvent(event);
  }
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
    createElement: (tag = 'div') => new FakeElement(tag),
    createTextNode: (text: string) => {
      const el = new FakeElement('#text');
      el.textContent = text;
      return el;
    },
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
  });
  const resizeObservers: { el: FakeElement; run: () => void }[] = [];
  class FakeResizeObserver {
    constructor(private readonly run: () => void) {}
    observe(el: FakeElement): void { resizeObservers.push({ el, run: this.run }); }
    disconnect(): void {}
  }
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('Element', FakeElement);
  vi.stubGlobal('HTMLElement', FakeElement);
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);

  /** Dispara em `target`, sobe pelos pais e termina em `window`, como no navegador. */
  function fire(target: FakeElement | EventTarget, type: string, props: EventProps = {}): void {
    const path: EventTarget[] = [];
    for (let el = target instanceof FakeElement ? target : null; el; el = el.parent) path.push(el);
    for (const at of [...path, ...target === document ? [document] : [], window]) {
      const event = new Event(type, { cancelable: true });
      for (const [key, value] of Object.entries({ ...props, target })) Object.defineProperty(event, key, { value });
      at.dispatchEvent(event);
      if (event.cancelBubble) break; // stopPropagation
    }
  }

  /** Roda os callbacks dos ResizeObserver observando `el` (ou todos). */
  function resize(el?: FakeElement): void {
    for (const entry of resizeObservers) if (!el || entry.el === el) entry.run();
  }

  return { window, document, fire, resize };
}
