import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-waggle-dance-decoder.js', import.meta.url), 'utf8');

function setup() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'S', 'L', 'T'].map(k => [k, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

function selectBearing(g, bearing) {
  while (g.state.bearing !== bearing) g.game.action('bearing-next');
}
function selectDistance(g, distance) {
  while (g.state.distance < distance) g.game.action('distance-up');
  while (g.state.distance > distance) g.game.action('distance-down');
}

test('registers the waggle decoder and six touch controls', () => {
  const g = setup();
  g.game.draw();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Waggle Dance Decoder', 'puzzle']);
  expect(g.api.buttons.map(row => row[1])).toEqual([
    'bearing-prev', 'bearing-next', 'distance-down', 'distance-up', 'decode', 'restart'
  ]);
});

test('decodes three bearings and ranges for 60 points', () => {
  const g = setup();
  selectBearing(g, 1); selectDistance(g, 2); g.game.action('decode');
  expect(g.state.source).toBe(1);
  selectBearing(g, 5); selectDistance(g, 3); g.game.action('decode');
  expect(g.state.source).toBe(2);
  selectBearing(g, 2); selectDistance(g, 1); g.game.action('decode');
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
});

test('wrong bearing or range costs a mistake without advancing the scout', () => {
  const g = setup();
  g.game.action('decode');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.source).toBe(0);
  expect(g.state.score).toBe(0);
});

test('three mistakes end the shift', () => {
  const g = setup();
  g.game.action('decode');
  g.game.action('decode');
  g.game.action('decode');
  expect(g.api.result.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});

test('bearing wraps, distance stays bounded, restart and timeout work', () => {
  const g = setup();
  g.game.action('bearing-prev');
  expect(g.state.bearing).toBe(7);
  g.game.action('distance-down');
  g.game.action('distance-down');
  expect(g.state.distance).toBe(1);
  g.game.action('distance-up');
  expect(g.state.distance).toBe(2);
  g.game.action('restart');
  expect(g.state.source).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.timer).toBe(100);
  expect(g.state.ended).toBe(false);
  g.game.update(101);
  expect(g.api.result.won).toBe(false);
});

test('320px Android touchscreen completes all three scout routes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Waggle Dance Decoder');
  await page.getByRole('button', { name: 'Play Pocket Waggle Dance Decoder', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Waggle Dance Decoder');

  await page.getByRole('button', { name: 'BEARING ▶', exact: true }).tap();
  await page.getByRole('button', { name: 'DECODE', exact: true }).tap();

  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'BEARING ▶', exact: true }).tap();
  await page.getByRole('button', { name: 'DISTANCE +', exact: true }).tap();
  await page.getByRole('button', { name: 'DECODE', exact: true }).tap();

  await page.getByRole('button', { name: 'BEARING ▶', exact: true }).tap();
  await page.getByRole('button', { name: 'BEARING ▶', exact: true }).tap();
  await page.getByRole('button', { name: 'DISTANCE −', exact: true }).tap();
  await page.getByRole('button', { name: 'DECODE', exact: true }).tap();

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All three nectar routes decoded');
});
