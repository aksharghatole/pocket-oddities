import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-belay-buddy.js', import.meta.url), 'utf8');

function boot() {
  let factory;
  let metadata;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'S', 'L', 'T'].map(name => [name, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(points = 1) { state.score += points; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, api, metadata };
}

function clearPitch(g, targetSlack, needsClip) {
  while (g.state.slack < targetSlack) g.game.action('pay-out');
  while (g.state.slack > targetSlack) g.game.action('take-in');
  if (needsClip) g.game.action('clip');
  g.game.action('belay');
}

test('registers one strategy game with four large touch controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 3)).toEqual(['Pocket Belay Buddy', 'strategy', '🧗‍♀️']);
  expect(g.api.buttons.map(button => button[1])).toEqual(['take-in', 'pay-out', 'clip', 'belay']);
});

test('clears all six pitches with correct slack and clip states', () => {
  const g = boot();
  const route = [[2, true], [3, false], [1, true], [2, true], [4, false], [2, true]];
  for (const [slack, clip] of route) clearPitch(g, slack, clip);
  expect(g.api.result.won).toBe(true);
  expect(g.state.pitch).toBe(6);
  expect(g.state.score).toBe(100);
  expect(g.state.mistakes).toBe(0);
});

test('three unsafe belays end the session', () => {
  const g = boot();
  g.game.action('belay');
  g.game.action('belay');
  g.game.action('belay');
  expect(g.api.result.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});

test('slack remains between zero and five and clip can be toggled', () => {
  const g = boot();
  for (let i = 0; i < 8; i++) g.game.action('take-in');
  expect(g.state.slack).toBe(0);
  for (let i = 0; i < 10; i++) g.game.action('pay-out');
  expect(g.state.slack).toBe(5);
  g.game.action('clip');
  expect(g.state.clipped).toBe(true);
  g.game.action('clip');
  expect(g.state.clipped).toBe(false);
});

test('timeout ends the session and restart resets all progress', () => {
  const g = boot();
  clearPitch(g, 2, true);
  g.game.action('restart');
  expect(g.state.pitch).toBe(0);
  expect(g.state.slack).toBe(2);
  expect(g.state.clipped).toBe(false);
  expect(g.state.score).toBe(10);
  expect(g.state.mistakes).toBe(0);
  g.game.timeout();
  expect(g.api.result.won).toBe(false);
});

async function start(page) {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Belay Buddy');
  await page.getByRole('button', { name: 'Play Pocket Belay Buddy', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Belay Buddy');
}

test('compact Android touch controls complete a full six-pitch route', async ({ page }) => {
  await start(page);
  const tap = name => page.getByRole('button', { name, exact: true }).tap();
  await tap('CLIP ROPE');
  await tap('BELAY');
  await tap('PAY OUT');
  await tap('BELAY');
  await tap('TAKE IN');
  await tap('TAKE IN');
  await tap('CLIP ROPE');
  await tap('BELAY');
  await tap('CLIP ROPE');
  await tap('BELAY');
  await tap('PAY OUT');
  await tap('PAY OUT');
  await tap('BELAY');
  await tap('TAKE IN');
  await tap('TAKE IN');
  await tap('CLIP ROPE');
  await tap('BELAY');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('perfect 100-point');
});

test('three incorrect belay touch actions end the round and restart works', async ({ page }) => {
  await start(page);
  const belay = page.getByRole('button', { name: 'BELAY', exact: true });
  await belay.tap();
  await belay.tap();
  await belay.tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Belay Buddy');
});
