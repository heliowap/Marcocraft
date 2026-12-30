import { expect, test, type Page } from '@playwright/test';
import { openMenu } from './helpers.js';

const modes = ['Sobrevivência', 'Criativo', 'Espectador'];
const commands = ['sobrevivencia', 'criativo', 'espectador'];

type GameProbe = {
  playing: boolean;
  player: { gamemode: number };
  input: { enabled: boolean };
  net: { sendChat(text: string): void };
};
type GameWindow = Window & { __marcocraft?: GameProbe };

async function join(page: Page, name: string, touch = false): Promise<void> {
  await openMenu(page, { name, viewDistance: 3 });
  const enter = page.getByRole('button', { name: 'Entrar no jogo' });
  if (touch) await enter.tap();
  else await enter.press('Enter');
  await page.waitForFunction(() => (window as GameWindow).__marcocraft?.playing);
  await expect(page.locator('#playerlist > div').filter({ hasText: name })).toHaveCount(1);
}

async function confirmedMode(page: Page): Promise<number> {
  return page.evaluate(() => (window as GameWindow).__marcocraft!.player.gamemode);
}

async function restoreMode(page: Page, initial: number): Promise<void> {
  if (await confirmedMode(page) === initial) return;
  await page.evaluate(command => (window as GameWindow).__marcocraft!.net.sendChat(command), `/gamemode ${commands[initial]}`);
  await expect.poll(() => confirmedMode(page)).toBe(initial);
}

function optionMenus(page: Page) {
  const pause = page.locator('#pausescr');
  const options = page.locator('#optionsscr');
  return {
    pause,
    options,
    openOptions: pause.getByRole('button', { name: 'Opções...', exact: true }),
    resume: pause.getByRole('button', { name: 'Voltar ao jogo' }),
    switchMode: options.locator('#switchMode'),
  };
}

test('troca pelas Opções com teclado e devolve o foco à Pausa ao pressionar Esc', async ({ page }) => {
  await join(page, 'E2ETester');
  const initial = await confirmedMode(page);
  const target = initial === 1 ? 0 : 1;
  const { pause, options, openOptions, resume, switchMode } = optionMenus(page);
  try {
    const releasedPointer = await page.evaluate(() => {
      if (document.pointerLockElement === null) return false;
      document.exitPointerLock();
      return true;
    });
    if (!releasedPointer) await page.keyboard.press('Escape');
    await expect(resume).toBeFocused();
    // Ordem da Pausa: Voltar ao jogo, Modo de jogo, Teletransporte, Opções.
    await page.keyboard.press('Tab');
    await expect(pause.locator('#switchMode')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(pause.locator('#openTeleport')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(openOptions).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(options.locator('#currentMode')).toHaveText(`Modo atual · ${modes[initial]}`);
    await expect(switchMode).toBeFocused();
    await page.keyboard.press('Space');
    await expect(options.locator('#currentMode')).toHaveText(`Modo atual · ${modes[target]}`);
    await expect.poll(() => confirmedMode(page)).toBe(target);
    await expect(switchMode).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(options).toHaveCount(0);
    await expect(openOptions).toBeFocused();
    await expect(pause.locator('#currentMode')).toHaveText(`Modo atual · ${modes[target]}`);
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(resume).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(pause).toHaveCount(0);
    expect(await confirmedMode(page)).toBe(target);
    expect(await page.evaluate(() => (window as GameWindow).__marcocraft!.input.enabled)).toBe(true);
  } finally {
    await restoreMode(page, initial);
  }
});

test.describe('Opções por toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('confirma mudanças nos dois menus e respeita a restrição para visitantes', async ({ page }) => {
    await join(page, 'E2ETester', true);
    const initial = await confirmedMode(page);
    const target = initial === 1 ? 0 : 1;
    const { pause, options, openOptions, resume, switchMode } = optionMenus(page);
    const joystick = page.locator('#touch-stick');
    const pauseButton = page.locator('[data-code="Escape"]');
    try {
      await pauseButton.tap();
      await openOptions.tap();
      await expect(switchMode).toHaveText(`Mudar para ${modes[target]}`);
      await switchMode.tap();
      await expect(options.locator('#currentMode')).toHaveText(`Modo atual · ${modes[target]}`);
      await expect.poll(() => confirmedMode(page)).toBe(target);
      await options.getByRole('button', { name: 'Concluído', exact: true }).tap();
      await expect(openOptions).toBeFocused();
      await expect(pause.locator('#currentMode')).toHaveText(`Modo atual · ${modes[target]}`);
      await pause.locator('#switchMode').tap();
      await expect(pause.locator('#currentMode')).toHaveText(`Modo atual · ${modes[initial]}`);
      await resume.tap();
      await expect(joystick).toBeVisible();
    } finally {
      await restoreMode(page, initial);
    }

    await join(page, 'OptionsGuest', true);
    const guestMode = await confirmedMode(page);
    await pauseButton.tap();
    await expect(pause.locator('#switchMode')).toBeDisabled();
    await openOptions.tap();
    await expect(switchMode).toBeDisabled();
    await expect(switchMode).toHaveText('Troca restrita pelo servidor');
    await expect(options.locator('#currentMode')).toHaveText(`Modo atual · ${modes[guestMode]}`);
    await expect(options.getByRole('button', { name: 'Concluído', exact: true })).toBeFocused();
  });
});

test('a pausa leva ao alto da montanha e de volta', async ({ page }) => {
  await join(page, 'E2ETester');
  const place = () => page.evaluate(() => { const { x, y, z } = (window as unknown as { __marcocraft: { player: { body: { x: number; y: number; z: number } } } }).__marcocraft.player.body; return { x, y, z }; });
  const travel = async (where: string) => {
    await expect(async () => {
      if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
      await expect(page.locator('#pausescr')).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.getByRole('button', { name: 'Teletransporte...' }).click();
    await page.locator('#teleportscr').getByRole('button', { name: where, exact: true }).click();
    await expect(page.locator('#teleportscr')).toHaveCount(0);
  };
  const before = await place();
  await travel('Alto da montanha');
  await expect.poll(async () => (await place()).y).toBeGreaterThan(100);
  await page.waitForTimeout(2500);
  await travel('Lugar anterior');
  await expect.poll(async () => { const now = await place(); return Math.hypot(now.x - before.x, now.z - before.z); }).toBeLessThan(4);
});
