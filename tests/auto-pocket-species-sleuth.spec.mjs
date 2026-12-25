import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-species-sleuth.js', import.meta.url), 'utf8');

function boot() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register: (meta, create) => { metadata = meta; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, elapsed: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {} },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { api, game, metadata, state };
}

const answers = [
  [true, false, true],
  [false, true, false],
  [true, true, false]
];
const species = [1, 1, 0];

function answerQuestion(game, yes) {
  game.tap(yes ? 90 : 270, 315);
}
function identify(game, index) {
  game.tap(180, 275 + index * 39);
}
function solveRound(game, index) {
  for (const yes of answers[index]) answerQuestion(game, yes);
  identify(game, species[index]);
}

test('registers the field-key game and identifies all three specimens', () => {
  const { api, game, metadata, state } = boot();
  expect(metadata[0]).toBe('Pocket Species Sleuth');
  for (let round = 0; round < 3; round++) solveRound(game, round);
  expect(state.identified).toHaveLength(3);
  expect(state.score).toBe(60);
  expect(api.result.won).toBe(true);
});

test('a wrong diagnostic trait costs a strike without advancing the key', () => {
  const { game, state } = boot();
  answerQuestion(game, false);
  expect(state.strikes).toBe(1);
  expect(state.question).toBe(0);
});

test('a wrong species identification costs a strike and allows another attempt', () => {
  const { game, state } = boot();
  answers[0].forEach(value => answerQuestion(game, value));
  identify(game, 0);
  expect(state.strikes).toBe(1);
  expect(state.phase).toBe('identify');
});

test('three wrong trait readings end the field session', () => {
  const { api, game, state } = boot();
  answerQuestion(game, false);
  answerQuestion(game, false);
  answerQuestion(game, false);
  expect(state.strikes).toBe(3);
  expect(api.result.won).toBe(false);
});

test('restart clears progress and the strike counter', () => {
  const { game, state } = boot();
  answerQuestion(game, false);
  solveRound(game, 0);
  game.init();
  expect(state.round).toBe(0);
  expect(state.question).toBe(0);
  expect(state.strikes).toBe(0);
  expect(state.identified).toHaveLength(0);
  expect(state.score).toBe(0);
});

test('the field session times out after 105 seconds', () => {
  const { api, game } = boot();
  game.update(105);
  expect(api.result.won).toBe(false);
});

test('drawing supports both diagnostic and identification phases', () => {
  const { game, state } = boot();
  expect(() => game.draw()).not.toThrow();
  answers[0].forEach(value => answerQuestion(game, value));
  expect(state.phase).toBe('identify');
  expect(() => game.draw()).not.toThrow();
});

test('compact Android touchscreen can answer traits and identify all specimens', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Species Sleuth');
  await page.getByRole('button', { name: 'Play Pocket Species Sleuth', exact: true }).tap();
  const canvas = page.locator('#arena');
  await expect(canvas).toBeVisible();
  const tapAt = async (x, y) => {
    const box = await canvas.boundingBox();
    await canvas.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
  };
  for (let round = 0; round < 3; round++) {
    for (const yes of answers[round]) await tapAt(yes ? 90 : 270, 315);
    await tapAt(180, 275 + species[round] * 39);
  }
  await expect(page.locator('#play-screen')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Species Sleuth');
});
