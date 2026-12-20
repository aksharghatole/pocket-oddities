import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-mercury-mosaic.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { outcome = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const answers = [
  [2, 3, 1, 4],
  [3, 1, 4, 2],
  [1, 3, 2, 3]
];

function fill(run, answer) {
  answer.forEach((length, gauge) => {
    for (let segment = 0; segment < length; segment++) run.game.action('gauge-' + gauge);
  });
  run.game.action('check');
}

test('registers a distinct four-thermometer clue puzzle', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Mercury Mosaic');
  expect(run.api.buttons.map(button => button[1])).toEqual(['check', 'clear']);
  expect(run.state.lengths).toEqual([0, 0, 0, 0]);
});

test('three valid mercury mosaics clear the glassworks', () => {
  const run = boot();
  answers.forEach(answer => fill(run, answer));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(105);
});

test('faulty readings crack the thermometers and clear remains free', () => {
  const run = boot();
  run.game.action('gauge-0');
  run.game.action('clear');
  expect(run.state.lengths).toEqual([0, 0, 0, 0]);
  run.game.action('check');
  run.game.action('check');
  run.game.action('check');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android touch fills and checks the first mosaic', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Mercury Mosaic');
  await page.getByRole('button', { name: 'Play Pocket Mercury Mosaic', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  const bulbs = [[77, 123], [201, 123], [77, 247], [201, 247]];
  for (let gauge = 0; gauge < answers[0].length; gauge++) {
    for (let segment = 0; segment < answers[0][gauge]; segment++) {
      await canvas.tap({ position: { x: box.width * bulbs[gauge][0] / 360, y: box.height * bulbs[gauge][1] / 450 } });
    }
  }
  await page.getByRole('button', { name: 'CHECK READING', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('35');
  await expect(page.locator('#game-title')).toHaveText('Pocket Mercury Mosaic');
});
