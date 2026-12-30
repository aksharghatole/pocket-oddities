import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-windlass-keeper.js', import.meta.url), 'utf8');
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
  return { game, state, metadata, get buttons() { return buttons; }, outcome: () => outcome };
}
function lift(g, gear, turns) {
  g.game.action('gear-' + gear);
  for (let i = 0; i < turns; i++) g.game.action('crank');
  g.game.action('lock');
}

test('registers Windlass Keeper with six touch controls and draws', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Windlass Keeper', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual(['gear-1', 'gear-2', 'gear-3', 'crank', 'lock', 'restart']);
  expect(g.state.t).toBe(120);
  expect(() => g.game.draw()).not.toThrow();
});

test('lifts all three salvage loads with their correct gear and turn counts for 60 points', () => {
  const g = boot();
  lift(g, 2, 3);
  expect(g.state.round).toBe(1);
  lift(g, 1, 8);
  expect(g.state.round).toBe(2);
  lift(g, 3, 3);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects a wrong gear or turn count and resets the slipping load', () => {
  const g = boot();
  lift(g, 1, 6);
  expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(1);
  expect(g.state.height).toBe(0);
  expect(g.state.turns).toBe(0);
  expect(g.state.gear).toBe(1);
});

test('three failed lifts end the shift', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) lift(g, 3, 3);
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('changing gear after winding or overshooting causes a safe reset', () => {
  const g = boot();
  g.game.action('gear-2');
  g.game.action('crank');
  g.game.action('gear-1');
  expect(g.state.misses).toBe(1);
  expect(g.state.height).toBe(0);
  g.game.action('gear-3');
  g.game.action('crank');
  g.game.action('crank');
  g.game.action('crank');
  g.game.action('crank');
  expect(g.state.misses).toBe(2);
  expect(g.state.height).toBe(0);
});

test('restart resets score, lift height, gear, slips and timer', () => {
  const g = boot();
  lift(g, 2, 3);
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.height).toBe(0);
  expect(g.state.turns).toBe(0);
  expect(g.state.gear).toBe(1);
  expect(g.state.misses).toBe(0);
  expect(g.state.t).toBe(120);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the windlass shift', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen lifts all three loads using real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Windlass Keeper');
  await page.getByRole('button', { name: 'Play Pocket Windlass Keeper', exact: true }).tap();
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();
  await tap('GEAR 2:1'); for (let i = 0; i < 3; i++) await tap('CRANK'); await tap('LOCK PAWL');
  await tap('GEAR 1:1'); for (let i = 0; i < 8; i++) await tap('CRANK'); await tap('LOCK PAWL');
  await tap('GEAR 3:1'); for (let i = 0; i < 3; i++) await tap('CRANK'); await tap('LOCK PAWL');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
