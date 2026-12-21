import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-tide-table.js', import.meta.url), 'utf8');
function createGame() {
  let metadata, factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base() {}, R() {}, O() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; }, beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api); game.init();
  return { metadata, state, api, game };
}

test('Tide Table registers a clockwise basin-balancing puzzle', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 4)).toEqual([
    'Pocket Tide Table', 'puzzle', '🌊',
    'Balance three tide basins by sending water through a one-way sluice.'
  ]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['pour-0', 'pour-1', 'pour-2', 'reset']);
  expect(() => run.game.draw()).not.toThrow();
});

test('the three intended sluice sequences balance every basin', () => {
  const run = createGame();
  [0, 0, 0, 1, 1].forEach(i => run.game.action('pour-' + i));
  expect([...run.state.levels]).toEqual([2, 2, 2]);
  expect(run.state.round).toBe(1);
  [1, 1, 1, 2, 2].forEach(i => run.game.action('pour-' + i));
  expect([...run.state.levels]).toEqual([2, 2, 2]);
  expect(run.state.round).toBe(2);
  [0, 0, 2, 2].forEach(i => run.game.action('pour-' + i));
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(60);
});

test('empty sluices do not consume moves and reset restores the current table', () => {
  const run = createGame();
  run.game.action('pour-1');
  expect(run.state.moves).toBe(0);
  run.game.action('pour-0');
  expect(run.state.moves).toBe(1);
  run.game.action('reset');
  expect([...run.state.levels]).toEqual([5, 1, 0]);
  expect(run.state.moves).toBe(0);
});

test('using the full move budget without balancing ends the game', () => {
  const run = createGame();
  [0, 0, 0, 0, 0].forEach(i => run.game.action('pour-' + i));
  expect(run.api.result.won).toBe(false);
});

test('compact Android touch can operate a sluice through the canvas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Tide Table');
  await page.getByRole('button', { name: 'Play Pocket Tide Table', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tide Table');
  const canvas = page.locator('#arena');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * 0.2, y: box.height * 0.78 } });
  await expect(page.locator('#instruction')).toContainText(/Tide|sluice|moves/i);
});
