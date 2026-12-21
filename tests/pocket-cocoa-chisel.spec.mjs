import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-cocoa-chisel.js', import.meta.url), 'utf8');

function createGame() {
  let metadata, factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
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
  [[2, 3], [4, 1]],
  [[1, 4], [3, 2]],
  [[0, 4], [2, 3], [3, 2], [4, 1]]
];

function tapCell(game, row, column) {
  game.tap(50 + (column + 0.5) * 52, 112 + (row + 0.5) * 52);
}

function rowLengths(tablet) {
  return Array.from({ length: 5 }, (_, row) => tablet.slice(row * 5, row * 5 + 5).filter(Boolean).length);
}

test('Cocoa Chisel registers one touch-first southeast-bite puzzle', () => {
  const run = createGame();
  expect(run.metadata).toEqual([
    'Pocket Cocoa Chisel', 'puzzle', '🍫',
    'Carve a chocolate tablet into three tiny staircase silhouettes.',
    expect.any(String)
  ]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['reset']);
});

test('the curated bite corners carve all three silhouettes', () => {
  const run = createGame();
  solutions.forEach((bites, level) => {
    bites.forEach(([row, column]) => tapCell(run.game, row, column));
    if (level < 2) expect(run.state.round).toBe(level + 1);
  });
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(75);
  expect(() => run.game.draw()).not.toThrow();
});

test('a bite removes its square and the complete southeast rectangle', () => {
  const run = createGame();
  tapCell(run.game, 2, 3);
  expect(rowLengths(run.state.tablet)).toEqual([5, 5, 3, 3, 3]);
  expect(run.state.moves).toBe(1);
});

test('bitten gaps cannot spend moves and RESET TABLET restores the board', () => {
  const run = createGame();
  tapCell(run.game, 2, 3);
  tapCell(run.game, 4, 4);
  expect(run.state.moves).toBe(1);
  run.game.action('reset');
  expect(run.state.moves).toBe(0);
  expect(run.state.tablet.filter(Boolean)).toHaveLength(25);
});

test('three wrong silhouettes close the cocoa shop', () => {
  const run = createGame();
  for (let attempt = 0; attempt < 3; attempt++) {
    tapCell(run.game, 4, 4);
    tapCell(run.game, 3, 4);
  }
  expect(run.state.misses).toBe(3);
  expect(run.api.result.won).toBe(false);
  expect(run.state.score).toBe(0);
});

test('compact Android touch can carve the first cocoa silhouette', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Cocoa Chisel');
  await page.getByRole('button', { name: 'Play Pocket Cocoa Chisel', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cocoa Chisel');
  const canvas = page.locator('#arena');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  for (const [row, column] of solutions[0]) {
    await canvas.tap({ position: {
      x: box.width * (50 + (column + 0.5) * 52) / 360,
      y: box.height * (112 + (row + 0.5) * 52) / 450
    } });
  }
  await expect(page.locator('#score')).toHaveText('25');
  await expect(page.locator('#game-description')).toContainText('staircase silhouettes');
});
