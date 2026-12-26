import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-sandpile-shrine.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'S', 'T'].map(key => [key, () => {}])),
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const cell = index => [57 + (index % 3) * 82 + 39, 108 + Math.floor(index / 3) * 82 + 39];
const tapSequence = (run, sequence) => sequence.forEach(index => run.game.tap(...cell(index)));

test('registers one sandpile game with a large reset control', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Sandpile Shrine');
  expect(run.metadata[1]).toBe('puzzle');
  expect(Array.from(run.state.cells)).toEqual([0,0,0,0,0,0,0,0,0]);
  expect(run.api.buttons.map(button => button[1])).toEqual(['reset']);
  expect(() => run.game.draw()).not.toThrow();
});

test('four center grains topple into the first target mosaic', () => {
  const run = boot();
  tapSequence(run, [4,4,4]);
  expect(run.state.cells[4]).toBe(3);
  tapSequence(run, [4]);
  expect(run.state.round).toBe(1);
  expect(run.state.score).toBe(30);
  expect(run.state.moves).toBe(0);
});

test('reset restores the current level after a wrong pour', () => {
  const run = boot();
  run.game.tap(...cell(0));
  expect(run.state.cells[0]).toBe(1);
  run.game.action('reset');
  expect(Array.from(run.state.cells)).toEqual([0,0,0,0,0,0,0,0,0]);
  expect(run.state.moves).toBe(0);
});

test('the three intended cascades complete the shrine', () => {
  const run = boot();
  tapSequence(run, [4,4,4,4]);
  tapSequence(run, [4,0,1]);
  tapSequence(run, [4,4,0,8,4]);
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.round).toBe(3);
  expect(run.state.score).toBe(90);
});

test('compact Android taps trigger a cascade and support reset', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Sandpile Shrine');
  await page.getByRole('button', { name: 'Play Pocket Sandpile Shrine', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  const [x, y] = cell(4);
  for (let count = 0; count < 4; count++) {
    await canvas.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
  }
  await expect(page.locator('#score')).toHaveText('30');
  await page.getByRole('button', { name: 'RESET BOARD', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Sandpile Shrine');
});
