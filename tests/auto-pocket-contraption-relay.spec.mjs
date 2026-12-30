import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-contraption-relay.js', import.meta.url), 'utf8');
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
  const col = index % 2, row = Math.floor(index / 2);
  g.game.tap(18 + col * 162 + 81, 316 + row * 38 + 19);
}
function solve(g, names) { for (const name of names) tap(g, ['ramp','lever','fan','bell','restart'].indexOf(name)); }

test('registers the game with five touch controls and draws the machine diagram', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Contraption Relay', 'puzzle']);
  expect(g.buttons.map(row => row[1])).toEqual(['ramp','lever','fan','bell','restart']);
  expect(g.state.t).toBe(100);
  expect(() => g.game.draw()).not.toThrow();
});

test('completes all three chain reactions for 60 points', () => {
  const g = boot();
  solve(g, ['ramp','lever','bell','fan','ramp','bell','lever','fan','bell']);
  expect(g.state.stage).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('three wrong components end the workshop', () => {
  const g = boot();
  tap(g, 2); tap(g, 2); tap(g, 2);
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('wrong component does not advance the assembly slot', () => {
  const g = boot();
  tap(g, 1);
  expect(g.state.placed).toEqual([]);
  tap(g, 0);
  expect(g.state.placed).toEqual(['ramp']);
});

test('restart resets progress, score, mistakes and timer', () => {
  const g = boot();
  solve(g, ['ramp','lever','bell']);
  tap(g, 4);
  expect(g.state.stage).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.placed).toEqual([]);
  expect(g.state.t).toBe(100);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the workshop', () => {
  const g = boot();
  g.game.update(101);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all three machines using canvas taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Contraption Relay');
  await page.getByRole('button', { name: 'Play Pocket Contraption Relay', exact: true }).tap();
  await page.addInitScript(() => { HTMLCanvasElement.prototype.setPointerCapture = function () {}; });
  const canvas = page.locator('#arena');
  const touch = (x, y) => canvas.evaluate((el, point) => {
    const rect = el.getBoundingClientRect();
    const options = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
      clientX: rect.left + point.x * rect.width / 360, clientY: rect.top + point.y * rect.height / 450 };
    el.dispatchEvent(new PointerEvent('pointerdown', { ...options, buttons: 1 }));
    el.dispatchEvent(new PointerEvent('pointerup', { ...options, buttons: 0 }));
  }, { x, y });
  const taps = [0,1,3,2,0,3,1,2,3];
  for (const index of taps) {
    const col = index % 2, row = Math.floor(index / 2);
    await touch(18 + col * 162 + 81, 316 + row * 38 + 19);
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
