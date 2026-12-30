import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-orbital-life-support.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, buttons = [], outcome = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'T'].map(key => [key, () => {}])),
    controls(rows) { buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } } }, { timeout: 1000 });
  const game = factory(api); game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}
function press(g, name) { g.game.action(name); }
function solve(g, actions) { actions.forEach(name => press(g, name)); press(g, 'submit'); }

test('registers an eight-control Android-first life-support puzzle and renders', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Orbital Life Support', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual(['o2-down','o2-up','thermal-down','thermal-up','water-down','water-up','submit','restart']);
  expect(g.state.power).toEqual([1,2,3]);
  expect(() => g.game.draw()).not.toThrow();
});

test('balances all three shifts and awards sixty points', () => {
  const g = boot();
  solve(g, ['water-down','o2-up']);
  expect(g.state.round).toBe(1);
  solve(g, ['thermal-down','o2-up','water-down','o2-up']);
  expect(g.state.round).toBe(2);
  solve(g, ['water-down','thermal-up']);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects an incorrect allocation and ends after three faults', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) press(g, 'submit');
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('power cannot exceed six or fall below zero', () => {
  const g = boot();
  press(g, 'o2-up');
  expect(g.state.power).toEqual([1,2,3]);
  press(g, 'o2-down'); press(g, 'o2-down');
  expect(g.state.power[0]).toBe(0);
});

test('restart restores the first shift, budget, score and timer', () => {
  const g = boot();
  solve(g, ['water-down','o2-up']);
  press(g, 'restart');
  expect(g.state.round).toBe(0);
  expect(g.state.power).toEqual([1,2,3]);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.t).toBe(100);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the mission', () => {
  const g = boot(); g.game.update(101);
  expect(g.outcome()?.won).toBe(false);
  const h = boot(); h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all shifts with real canvas pointer taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Orbital Life Support');
  await page.getByRole('button', { name: 'Play Pocket Orbital Life Support', exact: true }).tap();
  await page.evaluate(() => { HTMLCanvasElement.prototype.setPointerCapture = function () {}; });
  const canvas = page.locator('#arena');
  const tapAt = async (x, y) => canvas.evaluate((el, p) => {
    const r = el.getBoundingClientRect();
    const opts = { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true,
      clientX: r.left + p.x * r.width / 360, clientY: r.top + p.y * r.height / 450 };
    el.dispatchEvent(new PointerEvent('pointerdown', { ...opts, buttons: 1 }));
    el.dispatchEvent(new PointerEvent('pointerup', { ...opts, buttons: 0 }));
  }, { x, y });
  const act = async (row, col) => tapAt(col ? 264 : 96, 318 + row * 36);
  // Shift 1: water down, oxygen up, stabilize.
  await act(2, 0); await act(0, 1); await act(3, 0);
  // Shift 2: thermal down, oxygen up, water down, oxygen up, stabilize.
  await act(1, 0); await act(0, 1); await act(2, 0); await act(0, 1); await act(3, 0);
  // Shift 3: water down, thermal up, stabilize.
  await act(2, 0); await act(1, 1); await act(3, 0);
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});