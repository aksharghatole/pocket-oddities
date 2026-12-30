import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-drawbridge-keeper.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, buttons = [], outcome = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}])),
    controls(rows) { buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}
function tap(g, index) {
  const col = index % 3, row = Math.floor(index / 3);
  g.game.tap(18 + col * 108 + 54, 270 + row * 48 + 24);
}
function cross(g, weight, height) {
  tap(g, 0);
  tap(g, weight === 'light' ? 1 : 2);
  tap(g, height === 'half' ? 3 : 4);
  tap(g, 5);
  tap(g, 6);
  tap(g, 7);
}

test('registers the drawbridge game with nine touch targets and renders', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Drawbridge Keeper', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual(['gates','weight-light','weight-heavy','height-half','height-full','raise','signal','lower','restart']);
  expect(g.state.t).toBe(110);
  expect(() => g.game.draw()).not.toThrow();
});

test('guides all three vessels through with correct counterweight and lift height', () => {
  const g = boot();
  cross(g, 'light', 'half');
  expect(g.state.round).toBe(1);
  cross(g, 'heavy', 'full');
  expect(g.state.round).toBe(2);
  cross(g, 'light', 'full');
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects unsafe order and resets the current crossing', () => {
  const g = boot();
  tap(g, 6);
  expect(g.state.misses).toBe(1);
  expect(g.state.gatesClosed).toBe(false);
  expect(g.state.spanRaised).toBe(false);
});

test('three unsafe operations end the watch', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) tap(g, 5);
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('does not lower the bridge before the ship clears', () => {
  const g = boot();
  tap(g, 0); tap(g, 1); tap(g, 3); tap(g, 5); tap(g, 7);
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
});

test('restart resets crossing, score, failures and timer', () => {
  const g = boot();
  cross(g, 'light', 'half');
  tap(g, 8);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.gatesClosed).toBe(false);
  expect(g.state.t).toBe(110);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the canal watch', () => {
  const g = boot();
  g.game.update(111);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all crossings through large canvas targets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Drawbridge Keeper');
  await page.getByRole('button', { name: 'Play Pocket Drawbridge Keeper', exact: true }).tap();
  await page.addInitScript(() => { HTMLCanvasElement.prototype.setPointerCapture = function () {}; });
  const canvas = page.locator('#arena');
  const tapAt = async index => {
    const col = index % 3, row = Math.floor(index / 3);
    await canvas.evaluate((el, point) => {
      const rect = el.getBoundingClientRect();
      const options = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
        clientX: rect.left + point.x * rect.width / 360, clientY: rect.top + point.y * rect.height / 450 };
      el.dispatchEvent(new PointerEvent('pointerdown', { ...options, buttons: 1 }));
      el.dispatchEvent(new PointerEvent('pointerup', { ...options, buttons: 0 }));
    }, { x: 18 + col * 108 + 54, y: 270 + row * 48 + 24 });
  };
  const cross = async (weight, height) => {
    await tapAt(0);
    await tapAt(weight === 'light' ? 1 : 2);
    await tapAt(height === 'half' ? 3 : 4);
    await tapAt(5); await tapAt(6); await tapAt(7);
  };
  await cross('light', 'half');
  await cross('heavy', 'full');
  await cross('light', 'full');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
