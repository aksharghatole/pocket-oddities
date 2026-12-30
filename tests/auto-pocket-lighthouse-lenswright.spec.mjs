import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-lighthouse-lenswright.js', import.meta.url), 'utf8');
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
function solve(g) {
  if (g.state.round === 0) { g.game.action('fire'); return; }
  if (g.state.round === 1) { g.game.action('slot-left'); g.game.action('rotate'); g.game.action('fire'); return; }
  g.game.action('slot-right'); g.game.action('slot-right'); g.game.action('rotate'); g.game.action('fire');
}

test('registers Lenswright with five thumb-sized controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Lighthouse Lenswright', 'puzzle']);
  expect(g.buttons.map(row => row[1])).toEqual(['slot-left', 'slot-right', 'rotate', 'fire', 'restart']);
  expect(g.state.t).toBe(105);
  expect(() => g.game.draw()).not.toThrow();
});

test('routes all three beams through the correct mirror mounts for 60 points', () => {
  const g = boot();
  solve(g); solve(g); solve(g);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('wrong mirror mount or face counts as a missed route', () => {
  const g = boot();
  g.game.action('slot-left');
  g.game.action('fire');
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
  expect(g.state.feedback).toContain('WRONG MOUNT');
  g.game.action('rotate');
  g.game.action('fire');
  expect(g.state.misses).toBe(2);
});

test('three missed routes end the night watch', () => {
  const g = boot();
  g.game.action('slot-left');
  g.game.action('fire');
  g.game.action('fire');
  g.game.action('fire');
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('mirror mounts stay within bounds and restart resets the puzzle', () => {
  const g = boot();
  g.game.action('slot-left');
  g.game.action('slot-left');
  expect(g.state.slot).toBe(1);
  g.game.action('slot-right');
  g.game.action('slot-right');
  expect(g.state.slot).toBe(3);
  g.game.action('restart');
  expect(g.state.slot).toBe(2);
  expect(g.state.face).toBe('/');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.ended).toBe(false);
});

test('timeout ends an unfinished night watch', () => {
  const g = boot();
  g.game.update(106);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen routes all three beams with real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Lighthouse Lenswright');
  await page.getByRole('button', { name: 'Play Pocket Lighthouse Lenswright', exact: true }).tap();
  await page.getByRole('button', { name: 'SEND BEAM', exact: true }).tap();
  await page.getByRole('button', { name: 'SLOT LEFT', exact: true }).tap();
  await page.getByRole('button', { name: 'ROTATE MIRROR', exact: true }).tap();
  await page.getByRole('button', { name: 'SEND BEAM', exact: true }).tap();
  await page.getByRole('button', { name: 'SLOT RIGHT', exact: true }).tap();
  await page.getByRole('button', { name: 'SLOT RIGHT', exact: true }).tap();
  await page.getByRole('button', { name: 'ROTATE MIRROR', exact: true }).tap();
  await page.getByRole('button', { name: 'SEND BEAM', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
