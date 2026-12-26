import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-tether-rescue.js', import.meta.url), 'utf8');
function createGame() {
  let metadata, factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window, Set }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base() {}, R() {}, O() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}
const firstRoute = [21, 22, 17, 12, 7, 8, 9, 4];
const secondRoute = [15, 10, 5, 0, 1, 2, 3, 4];
const thirdRoute = [15, 10, 5, 6, 7, 8, 9, 4];
function runRoute(run, route) { route.forEach(index => run.game.action('cell-' + index)); run.game.action('check'); }

test('Tether Rescue registers a segment-budget routing puzzle', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 4)).toEqual([
    'Pocket Tether Rescue', 'puzzle', '🪢',
    'Lay an unbroken rescue line through debris without wasting a single tether segment.'
  ]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['undo', 'check', 'reset']);
  expect(() => run.game.draw()).not.toThrow();
});

test('three valid eight-segment routes rescue every pod', () => {
  const run = createGame();
  runRoute(run, firstRoute);
  expect(run.state.round).toBe(1);
  runRoute(run, secondRoute);
  expect(run.state.round).toBe(2);
  runRoute(run, thirdRoute);
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(75);
});

test('rocks, non-neighbor moves and self-crossing are rejected', () => {
  const run = createGame();
  run.game.action('cell-16');
  expect(run.state.path).toEqual([20]);
  run.game.action('cell-10');
  expect(run.state.path).toEqual([20]);
  run.game.action('cell-21');
  run.game.action('cell-20');
  expect(run.state.path).toEqual([20, 21]);
});

test('UNDO and RESET recover the tether without consuming inspections', () => {
  const run = createGame();
  run.game.action('cell-21');
  run.game.action('cell-22');
  run.game.action('undo');
  expect(run.state.path).toEqual([20, 21]);
  run.game.action('reset');
  expect(run.state.path).toEqual([20]);
  expect(run.state.checks).toBe(0);
});

test('three unsuccessful inspections end the mission', () => {
  const run = createGame();
  run.game.action('check');
  run.game.action('check');
  run.game.action('check');
  expect(run.api.result.won).toBe(false);
  expect(run.state.checks).toBe(3);
});

test('compact Android touch lays the first rescue tether', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Tether Rescue');
  await page.getByRole('button', { name: 'Play Pocket Tether Rescue', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tether Rescue');
  const canvas = page.locator('#arena');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  for (const index of firstRoute) {
    const row = Math.floor(index / 5), col = index % 5;
    await canvas.tap({ position: {
      x: box.width * (45 + (col + .5) * 54) / 360,
      y: box.height * (112 + (row + .5) * 54) / 450
    } });
  }
  await page.getByRole('button', { name: 'CHECK', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('25');
});
