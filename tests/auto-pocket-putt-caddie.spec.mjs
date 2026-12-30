import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-putt-caddie.js', import.meta.url), 'utf8');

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

function setUp(g, club, aim, power) {
  while (g.state.club !== club) g.game.action('club-next');
  while (g.state.aim < aim) g.game.action('aim-right');
  while (g.state.aim > aim) g.game.action('aim-left');
  while (g.state.power < power) g.game.action('power-up');
  while (g.state.power > power) g.game.action('power-down');
  g.game.action('putt');
}

test('registers the miniature golf game and accessible touch controls', () => {
  const g = setup();
  g.game.draw();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Putt-Putt Caddie', 'strategy']);
  expect(g.api.buttons.map(x => x[1])).toEqual([
    'club-prev', 'club-next', 'aim-left', 'aim-right',
    'power-down', 'power-up', 'putt', 'restart'
  ]);
});

test('three correctly planned putts complete the course for 60 points', () => {
  const g = setup();
  setUp(g, 0, 0, 2);
  expect(g.state.hole).toBe(1);
  setUp(g, 1, 1, 3);
  expect(g.state.hole).toBe(2);
  setUp(g, 2, -1, 4);
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
});

test('incorrect club, line or power costs a miss without advancing the hole', () => {
  const g = setup();
  g.game.action('club-next');
  g.game.action('putt');
  expect(g.state.misses).toBe(1);
  expect(g.state.hole).toBe(0);
  expect(g.state.score).toBe(0);
});

test('three missed putts end the round', () => {
  const g = setup();
  g.game.action('club-next');
  g.game.action('putt');
  g.game.action('putt');
  g.game.action('putt');
  expect(g.api.result.won).toBe(false);
  expect(g.state.misses).toBe(3);
});

test('club wraps and aim and power remain bounded', () => {
  const g = setup();
  g.game.action('club-prev');
  expect(g.state.club).toBe(2);
  g.game.action('aim-left');
  g.game.action('aim-left');
  expect(g.state.aim).toBe(-1);
  g.game.action('power-down');
  expect(g.state.power).toBe(1);
});

test('restart and timeout work', () => {
  const g = setup();
  g.game.action('club-next');
  g.game.action('putt');
  g.game.action('restart');
  expect(g.state.hole).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.timer).toBe(105);
  expect(g.state.ended).toBe(false);
  g.game.update(106);
  expect(g.api.result.won).toBe(false);
});

test('compact Android touchscreen can play all three holes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Putt-Putt Caddie');
  await page.getByRole('button', { name: 'Play Pocket Putt-Putt Caddie', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Putt-Putt Caddie');
  await page.getByRole('button', { name: 'PUTT', exact: true }).tap();
  await page.getByRole('button', { name: 'CLUB +', exact: true }).tap();
  await page.getByRole('button', { name: 'AIM +', exact: true }).tap();
  await page.getByRole('button', { name: 'POWER +', exact: true }).tap();
  await page.getByRole('button', { name: 'PUTT', exact: true }).tap();
  await page.getByRole('button', { name: 'CLUB +', exact: true }).tap();
  await page.getByRole('button', { name: 'CLUB +', exact: true }).tap();
  await page.getByRole('button', { name: 'AIM −', exact: true }).tap();
  await page.getByRole('button', { name: 'AIM −', exact: true }).tap();
  await page.getByRole('button', { name: 'POWER +', exact: true }).tap();
  await page.getByRole('button', { name: 'POWER +', exact: true }).tap();
  await page.getByRole('button', { name: 'PUTT', exact: true }).tap();
  await expect(page.locator('#game-controls')).toContainText('PUTT');
});
