import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-compost-coach.js', import.meta.url), 'utf8');
const recipes = [
  [['leaves', 2], ['food', 3]],
  [['leaves', 2], ['grass', 3]],
  [['leaves', 2], ['coffee', 3]]
];
function boot() {
  let factory, metadata, controls;
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base() {}, R() {}, O() {}, T() {} },
    controls(value) { controls = value; },
    addScore(n = 1) { state.score += n; },
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, api, metadata, controls };
}
function makeBatch(g, recipe) {
  for (const [material, amount] of recipe) {
    g.game.action('select-' + material);
    for (let i = 0; i < amount; i++) g.game.action('add');
  }
}
test('registers one strategy game with accessible material and batch controls', () => {
  const g = boot();
  expect(g.metadata[0]).toBe('Pocket Compost Coach');
  expect(g.metadata[1]).toBe('strategy');
  expect(g.controls.map(c => c[0])).toContain('INSPECT BATCH');
  expect(g.controls.map(c => c[0])).toContain('ADD SCOOP');
});
test('the three balanced recipes pass and award a perfect score', () => {
  const g = boot();
  for (const recipe of recipes) {
    makeBatch(g, recipe);
    g.game.action('inspect');
  }
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
  g.game.draw();
});
test('an incomplete batch cannot be inspected or consume a strike', () => {
  const g = boot();
  g.game.action('select-leaves');
  g.game.action('add');
  g.game.action('inspect');
  expect(g.state.misses).toBe(0);
  expect(g.state.batch).toBe(0);
});
test('an out-of-range carbon and moisture mix fails inspection and clears the bin', () => {
  const g = boot();
  g.game.action('select-cardboard');
  for (let i = 0; i < 5; i++) g.game.action('add');
  g.game.action('inspect');
  expect(g.state.misses).toBe(1);
  expect(g.state.batch).toBe(0);
  expect(Object.values(g.state.counts).reduce((a, b) => a + b, 0)).toBe(0);
});
test('three failed batches end the shift', () => {
  const g = boot();
  for (let round = 0; round < 3; round++) {
    g.game.action('select-cardboard');
    for (let i = 0; i < 5; i++) g.game.action('add');
    g.game.action('inspect');
  }
  expect(g.api.result.won).toBe(false);
  expect(g.state.misses).toBe(3);
});
test('the bin cannot exceed five scoops and remove reverses one addition', () => {
  const g = boot();
  g.game.action('select-leaves');
  for (let i = 0; i < 6; i++) g.game.action('add');
  expect(g.state.counts.leaves).toBe(5);
  g.game.action('remove');
  expect(g.state.counts.leaves).toBe(4);
});
test('restart clears progress, score, misses and timer', () => {
  const g = boot();
  makeBatch(g, recipes[0]);
  g.game.action('inspect');
  g.game.action('restart');
  expect(g.state.batch).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.remaining).toBe(110);
  expect(Object.values(g.state.counts).reduce((a, b) => a + b, 0)).toBe(0);
});
test('timeout ends the shift', () => {
  const g = boot();
  g.game.update(111);
  expect(g.api.result.won).toBe(false);
});
test('drawing works before play, during a recipe, and after victory', () => {
  const g = boot();
  g.game.draw();
  makeBatch(g, recipes[0]);
  g.game.draw();
  g.game.action('inspect');
  makeBatch(g, recipes[1]);
  g.game.action('inspect');
  makeBatch(g, recipes[2]);
  g.game.action('inspect');
  expect(g.api.result.won).toBe(true);
  g.game.draw();
});
test('compact Android touchscreen controls complete all three compost batches', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Compost Coach');
  await page.getByRole('button', { name: 'Play Pocket Compost Coach', exact: true }).tap();
  const add = page.getByRole('button', { name: 'ADD SCOOP', exact: true });
  const inspect = page.getByRole('button', { name: 'INSPECT BATCH', exact: true });
  for (const recipe of recipes) {
    for (const [material, amount] of recipe) {
      const label = ({ leaves: 'LEAVES', food: 'FOOD SCRAPS', grass: 'GRASS', coffee: 'COFFEE' })[material];
      await page.getByRole('button', { name: label, exact: true }).tap();
      for (let i = 0; i < amount; i++) await add.tap();
    }
    await inspect.tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
