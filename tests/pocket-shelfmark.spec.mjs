import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-shelfmark.js', import.meta.url), 'utf8');
const solutions = [
  ['field', 'fable', 'atlas', 'almanac'],
  ['moth', 'field', 'cloud', 'moon'],
  ['fable', 'atlas', 'almanac', 'field']
];
const books = [
  ['atlas', 'almanac', 'fable', 'field'],
  ['moon', 'moth', 'field', 'cloud'],
  ['fable', 'field', 'atlas', 'almanac']
];

function boot() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const art = Object.fromEntries(['base', 'R', 'O', 'S', 'L', 'T', 'panel'].map(name => [name, () => {}]));
  const result = { outcome: null };
  const api = {
    state, art, controls() {}, addScore(n = 1) { state.score += n; }, beep() {},
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, game, state, result };
}

function tapBook(game, id, round) {
  const column = books[round].indexOf(id);
  game.tap(48 + column * 88, 340);
}

function placeSolution(game, round) {
  for (const [shelf, id] of solutions[round].entries()) {
    tapBook(game, id, round);
    game.tap(48 + shelf * 88, 240);
  }
}

test('registers, initializes and draws a four-shelf deduction puzzle', () => {
  const { metadata, game, state } = boot();
  expect(metadata[0]).toBe('Pocket Shelfmark');
  expect(metadata[1]).toBe('puzzle');
  expect(state.placed).toEqual([null, null, null, null]);
  expect(() => game.draw()).not.toThrow();
});

test('clue order restores all three archive rooms', () => {
  const { game, state, result } = boot();
  for (let round = 0; round < solutions.length; round++) placeSolution(game, round);
  expect(state.round).toBe(3);
  expect(state.score).toBe(60);
  expect(result.outcome?.won).toBe(true);
});

test('three wrong shelf placements end the shift', () => {
  const { game, state, result } = boot();
  for (let i = 0; i < 3; i++) {
    tapBook(game, 'atlas', 0);
    game.tap(48, 240); // Field Guide belongs on the first shelf, not Atlas.
  }
  expect(state.mistakes).toBe(3);
  expect(result.outcome?.won).toBe(false);
});

test('compact Android touch controls finish the shelf puzzle', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Shelfmark');
  await page.getByRole('button', { name: 'Play Pocket Shelfmark', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  const tapPoint = async (x, y) => canvas.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
  for (let round = 0; round < solutions.length; round++) {
    for (const [shelf, id] of solutions[round].entries()) {
      const column = books[round].indexOf(id);
      await tapPoint(48 + column * 88, 340);
      await tapPoint(48 + shelf * 88, 240);
    }
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
