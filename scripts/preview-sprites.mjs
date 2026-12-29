// flock /tmp/opencode/browser.lock node scripts/preview-sprites.mjs
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import ts from 'typescript';

const ui = new URL('../packages/client/src/ui/', import.meta.url);
const read = file => readFileSync(new URL(file, ui));
const css = read('font.css').toString().replace('./fonts/marcocraft.ttf',
  `data:font/ttf;base64,${read('fonts/marcocraft.ttf').toString('base64')}`);
const { outputText } = ts.transpileModule(read('sprites.ts').toString(), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 600 } });
  await page.setContent(`<style>${css}
    body { margin: 32px; background: #282632; color: white; font-family: Marcocraft; }
    section { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 20px 0; }
    canvas { image-rendering: pixelated; }
  </style>`);
  await page.evaluate(async url => {
    const { spriteNames, spriteCanvas, installSprites } = await import(url);
    installSprites();
    function group(names) {
      const section = document.body.appendChild(document.createElement('section'));
      for (const name of names) {
        const c = spriteCanvas(name);
        c.style.width = `${c.width * 4}px`;
        section.append(c);
      }
    }
    const names = spriteNames;
    group(names.slice(names.indexOf('logo')));
    const text = 'Um pequeno jabuti xereta viu dez cegonhas felizes. Whisky, kiwi e maçã!';
    for (let i = 1; i <= 4; i++) {
      const p = document.body.appendChild(document.createElement('div'));
      p.style.cssText = `font-size:${8*i}px;line-height:${12*i}px;text-shadow:${i}px ${i}px #090810`;
      p.innerText = `${text}\n${i}×  0123456789 · ÁÉÍÓÚ ÀÊ ÃÕ Ç · Pão, poção, baú e carvão`;
    }
    for (const [first, end] of [['hotbar', 'coracao-fundo'], ['coracao-fundo', 'xp-fundo'],
      ['xp-fundo', 'botao'], ['botao', 'slider-alca'], ['slider-alca', 'pular'], ['pular', 'logo']]) {
      group(names.slice(names.indexOf(first), names.indexOf(end)));
    }
    const strip = document.body.appendChild(document.createElement('canvas'));
    strip.width = 182;
    strip.height = 9;
    strip.style.width = '728px';
    const ctx = strip.getContext('2d');
    for (let i = 0; i < 10; i++) {
      const x = 173 - 8 * i;
      ctx.drawImage(spriteCanvas('coracao-fundo'), 8 * i, 0);
      ctx.drawImage(spriteCanvas('comida-fundo'), x, 0);
      if (i > 7) continue;
      ctx.drawImage(spriteCanvas(i === 7 ? 'coracao-meio' : 'coracao'), 8 * i, 0);
      ctx.drawImage(spriteCanvas(i === 7 ? 'comida-meia' : 'comida'), x, 0);
    }
    await document.fonts.load('8px Marcocraft');
    await document.fonts.ready;
  }, `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
  await page.screenshot({ path: process.argv[2] ?? '/tmp/opencode/arte.png', fullPage: true });
} finally {
  await browser.close();
}
