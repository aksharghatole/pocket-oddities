import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-ant-atlas.js', import.meta.url), 'utf8');

function createGame() {
  let metadata, factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window, Set }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

const solutions = [
  [[2, 3], [3, 4]],
  [[4, 1], [5, 2], [3, 2]],
  [[2, 5], [1, 4], [3, 4]]
];

function tapCell(game, row, column) {
  game.tap(33 + (column + 0.5) * 42, 104 + (row + 0.5) * 42);
}

function runUntilSettled(run) {
  run.game.action('walk');
  for (let i = 0; i < 40 && run.state.walking && !run.state.ended; i++) run.game.update(0.12);
}

test('Ant Atlas registers one original touch-first color-turning puzzle', () => {
  const run = createGame();
  expect(run.metadata).toEqual([
    'Pocket Ant Atlas', 'puzzle', '🐜',
    'Paint turning tiles and chart a sugar route for a color-flipping clockwork ant.',
    expect.any(String)
  ]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['walk', 'reset']);
});

test('the curated painted routes solve all three maps', () => {
  const run = createGame();
  solutions.forEach((tiles, map) => {
    tiles.forEach(([row, column]) => tapCell(run.game, row, column));
    runUntilSettled(run);
    if (map < 2) expect(run.state.round).toBe(map + 1);
  });
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(75);
  expect(() => run.game.draw()).not.toThrow();
});

test('walking waits until the exact paint budget is used', () => {
  const run = createGame();
  tapCell(run.game, 2, 3);
  run.game.action('walk');
  expect(run.state.walking).toBe(false);
  expect(run.state.steps).toBe(0);
  expect(run.state.note).toContain('exactly 2');
});

test('paint can be moved and RESET MAP restores the current atlas', () => {
  const run = createGame();
  tapCell(run.game, 0, 0);
  tapCell(run.game, 0, 1);
  tapCell(run.game, 0, 0);
  expect(run.state.painted).toBe(1);
  run.game.action('reset');
  expect(run.state.painted).toBe(0);
  expect(run.state.tiles.filter(Boolean)).toHaveLength(0);
  expect([run.state.antRow, run.state.antColumn]).toEqual([3, 3]);
});

test('three off-page routes end the game without awarding score', () => {
  const run = createGame();
  for (let miss = 0; miss < 3; miss++) {
    tapCell(run.game, 0, 0);
    tapCell(run.game, 0, 1);
    runUntilSettled(run);
  }
  expect(run.state.misses).toBe(3);
  expect(run.api.result.won).toBe(false);
  expect(run.state.score).toBe(0);
});

test('compact Android touch can paint a route and collect the first map', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Ant Atlas');
  await page.getByRole('button', { name: 'Play Pocket Ant Atlas', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Ant Atlas');
  const canvas = page.locator('#arena');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  for (const [row, column] of solutions[0]) {
    await canvas.tap({ position: {
      x: box.width * (33 + (column + 0.5) * 42) / 360,
      y: box.height * (104 + (row + 0.5) * 42) / 450
    } });
  }
  await page.getByRole('button', { name: 'WALK', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('25', { timeout: 5000 });
  await expect(page.locator('#game-description')).toContainText('color-flipping clockwork ant');
});
