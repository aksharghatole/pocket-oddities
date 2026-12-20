import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-courtyard-mason.js', import.meta.url), 'utf8');

function createGame() {
  let metadata, factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window, Set }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

function place(game, indexes) {
  indexes.forEach(index => game.action('cell-' + index));
  game.action('inspect');
}

function tapCell(game, row, column) {
  game.tap(45 + (column + 0.5) * 54, 102 + (row + 0.5) * 54);
}

test('Courtyard Mason registers an exact area-and-perimeter puzzle', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 4)).toEqual([
    'Pocket Courtyard Mason', 'puzzle', '🧱',
    'Lay connected courtyard tiles with an exact area and outside edge.'
  ]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['clear', 'inspect']);
  expect(() => run.game.draw()).not.toThrow();
});

test('three valid connected plans complete the courtyard', () => {
  const run = createGame();
  [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([row, column]) => tapCell(run.game, row, column));
  run.game.action('inspect');
  expect(run.state.round).toBe(1);
  place(run.game, [2, 6, 7, 8, 12]);
  expect(run.state.round).toBe(2);
  place(run.game, [0, 1, 2, 5, 6, 7]);
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(60);
});

test('a disconnected plan is rejected even when its measurements match', () => {
  const run = createGame();
  place(run.game, [0, 1, 5, 6]);
  expect(run.state.round).toBe(1);
  place(run.game, [0, 1, 5, 6, 24]);
  expect(run.state.rejects).toBe(1);
  expect(run.state.note).toContain('touch the same courtyard');
  expect(run.state.round).toBe(1);
});

test('tapping a laid stone removes it and CLEAR restores an empty plan', () => {
  const run = createGame();
  run.game.action('cell-0');
  run.game.action('cell-1');
  run.game.action('cell-1');
  expect([...run.state.tiles]).toEqual([0]);
  run.game.action('clear');
  expect(run.state.tiles.size).toBe(0);
});

test('three rejected inspections close the courtyard', () => {
  const run = createGame();
  run.game.action('inspect');
  run.game.action('inspect');
  run.game.action('inspect');
  expect(run.api.result.won).toBe(false);
  expect(run.state.rejects).toBe(3);
});

test('compact Android touch lays and inspects the first courtyard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Courtyard Mason');
  await page.getByRole('button', { name: 'Play Pocket Courtyard Mason', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Courtyard Mason');
  const canvas = page.locator('#arena');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  for (const [row, column] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    await canvas.tap({ position: {
      x: box.width * (45 + (column + 0.5) * 54) / 360,
      y: box.height * (102 + (row + 0.5) * 54) / 450
    } });
  }
  await page.getByRole('button', { name: 'INSPECT', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-description')).toContainText('exact area');
});
