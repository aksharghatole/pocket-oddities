import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-cargo-lashmaster.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, controls;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state,
    art: { base(){}, R(){}, O(){}, L(){}, T(){} },
    colors: {},
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep(){},
    finish(won, message) { state.ended = true; state.message = message; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, result, metadata, controls };
}
function secure(game, route, tension) {
  game.action('route-' + route);
  game.action('tension-' + tension);
  game.action('secure');
}

test('registers one cargo-restraint game with accessible controls', () => {
  const r = boot();
  expect(r.metadata[0]).toBe('Pocket Cargo Lashmaster');
  expect(r.metadata[1]).toBe('strategy');
  expect(r.controls.map(c => c[1])).toEqual([
    'route-straight','route-cross','route-wrap',
    'tension-low','tension-medium','tension-high','secure','restart'
  ]);
});
test('correct strap paths and tensions secure all three loads for 60 points', () => {
  const r = boot();
  secure(r.game, 'cross', 'medium');
  secure(r.game, 'wrap', 'low');
  secure(r.game, 'straight', 'high');
  expect(r.state.score).toBe(60);
  expect(r.result.outcome?.won).toBe(true);
  expect(r.state.round).toBe(3);
});
test('wrong restraint can be corrected on the same load', () => {
  const r = boot();
  secure(r.game, 'straight', 'high');
  expect(r.state.misses).toBe(1);
  expect(r.state.round).toBe(0);
  secure(r.game, 'cross', 'medium');
  expect(r.state.round).toBe(1);
  expect(r.state.score).toBe(20);
});
test('three unsafe lashings end the shift and stop further actions', () => {
  const r = boot();
  for (let i = 0; i < 3; i++) secure(r.game, 'straight', 'high');
  expect(r.state.misses).toBe(3);
  expect(r.result.outcome?.won).toBe(false);
  r.game.action('route-wrap');
  expect(r.state.route).toBe('straight');
});
test('restart resets cargo, settings, misses, score and timer', () => {
  const r = boot();
  secure(r.game, 'cross', 'medium');
  secure(r.game, 'straight', 'high');
  expect(r.state.misses).toBe(1);
  r.game.action('restart');
  expect(r.state.round).toBe(0);
  expect(r.state.route).toBe('cross');
  expect(r.state.tension).toBe('medium');
  expect(r.state.misses).toBe(0);
  expect(r.state.score).toBe(0);
  expect(r.state.t).toBe(105);
  expect(r.state.ended).toBe(false);
});
test('timer expires and ends an unfinished loading shift', () => {
  const r = boot();
  r.game.update(106);
  expect(r.result.outcome?.won).toBe(false);
  expect(r.state.t).toBe(0);
});
test('route and tension controls reject unknown values', () => {
  const r = boot();
  r.game.action('route-teleport');
  r.game.action('tension-extreme');
  expect(r.state.route).toBe('cross');
  expect(r.state.tension).toBe('medium');
});
test('320px Android touchscreen secures all freight using real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Cargo Lashmaster');
  await page.getByRole('button', { name: 'Play Pocket Cargo Lashmaster', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cargo Lashmaster');
  await page.getByRole('button', { name: 'CROSS', exact: true }).tap();
  await page.getByRole('button', { name: 'MEDIUM TENSION', exact: true }).tap();
  await page.getByRole('button', { name: 'SECURE LOAD', exact: true }).tap();
  await page.getByRole('button', { name: 'WRAP', exact: true }).tap();
  await page.getByRole('button', { name: 'LOW TENSION', exact: true }).tap();
  await page.getByRole('button', { name: 'SECURE LOAD', exact: true }).tap();
  await page.getByRole('button', { name: 'STRAIGHT', exact: true }).tap();
  await page.getByRole('button', { name: 'HIGH TENSION', exact: true }).tap();
  await page.getByRole('button', { name: 'SECURE LOAD', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
