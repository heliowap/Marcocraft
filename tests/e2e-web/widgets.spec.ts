import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 720 } });

/** Monta uma tela com um controle de cada tipo; os valores recebidos ficam em `window.received`. */
async function mount(page: Page) {
  await page.goto('/');
  await page.evaluate(async path => {
    const w = await import(path) as typeof import('../../packages/client/src/ui/widgets.js');
    const received: unknown[] = [];
    (window as any).received = received;
    const note = (value: unknown) => { received.push(value); };
    document.getElementById('menuroot')!.replaceChildren(w.screen({
      id: 'amostra', title: 'Amostra',
      body: [
        w.button({ label: 'Inteiro', onClick: () => note('clique') }),
        w.row(w.button({ label: 'Meio', size: 'half', onClick: () => {} }),
          w.button({ label: 'Desligado', size: 'half', disabled: true, onClick: () => note('proibido') })),
        w.slider({ label: 'Campo de visão', min: 30, max: 110, value: 70, format: v => v === 110 ? 'Quake' : String(v), onInput: note }),
        w.toggle({ label: 'Nuvens', value: true, onChange: note }),
        w.cycle({ label: 'Escala', value: 2, onChange: note, options: [0, 1, 2].map(value => ({ value, label: value ? String(value) : 'Automática' })) }),
        w.textField({ label: 'Nome', maxLength: 5, onInput: note }),
      ],
      footer: [w.button({ label: 'Concluído', onClick: () => {} })],
    }));
  }, '/src/ui/widgets.ts');
}
const received = (page: Page) => page.evaluate(() => (window as any).received);

test('controles usam px de GUI e acompanham o tamanho da janela', async ({ page }) => {
  await mount(page);
  const size = async (name: string) => {
    const box = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    return [box.width, box.height];
  };
  expect(await size('Inteiro')).toEqual([600, 60]);
  expect(await size('Meio')).toEqual([294, 60]);
  await page.setViewportSize({ width: 854, height: 480 });
  await expect.poll(() => size('Inteiro')).toEqual([400, 40]);
  const slider = (await page.locator('.g-slider').boundingBox())!;
  expect([slider.width, slider.height]).toEqual([400, 40]);
});

test('controles funcionam por teclado e mouse e anunciam nome e valor', async ({ page }) => {
  await mount(page);
  const slider = page.getByRole('slider', { name: 'Campo de visão' });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.g-slider')).toHaveText('Campo de visão: 71');
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Quake');

  await page.getByRole('button', { name: 'Nuvens: Ligado' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Nuvens: Desligado' })).toBeFocused();
  const scale = page.getByRole('button', { name: /^Escala/ });
  await scale.click();
  await expect(scale).toHaveText('Escala: Automática');
  await scale.click({ modifiers: ['Shift'] });
  await expect(scale).toHaveText('Escala: 2');
  await page.getByRole('textbox', { name: 'Nome' }).pressSequentially('abcdefg');
  await expect(page.getByRole('button', { name: 'Desligado', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Inteiro' }).click();
  expect(await received(page)).toEqual([71, 110, false, 0, 2, 'a', 'ab', 'abc', 'abcd', 'abcde', 'clique']);
  await page.screenshot({ path: test.info().outputPath('controles.png') });
});
