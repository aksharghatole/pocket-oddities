import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-stamp-sort.js', import.meta.url), 'utf8');

function boot() {
  let factory;
  let result;
  vm.runInNewContext(source, { window: { PocketOddities: { register(_metadata, create) { factory = create; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'T'].map(name => [name, () => {}])),
    controls() {}, beep() {},
    addScore(points) { state.score += points; },
    finish(won) { result = won; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { game, state, result: () => result };
}

const post = (round, stamps) => {
  for (const stamp of stamps) round.game.action(`stamp-${stamp}`);
  round.game.action('post');
};

test('delivers four envelopes with minimum exact stamp counts', () => {
  const round = boot();
  for (const stamps of [[1, 4], [3, 3], [3, 4], [1, 1]]) {
    round.game.draw();
    post(round, stamps);
  }
  expect(round.result()).toBe(true);
  expect(round.state.score).toBe(60);
});

test('undoes a stamp and rejects overpaying or non-minimal postage', () => {
  const round = boot();
  post(round, [4, 1, 1]);
  expect(round.state.mistakes).toBe(1);
  round.game.action('undo');
  expect(round.state.stamps).toEqual([4, 1]);
  round.game.action('undo');
  expect(round.state.stamps).toEqual([4]);
  round.game.action('post');
  expect(round.state.mistakes).toBe(2);
  round.game.action('post');
  expect(round.result()).toBe(false);
});

test('Android touch taps stamps and posts an envelope', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Stamp Sort');
  await page.getByRole('button', { name: 'Play Pocket Stamp Sort', exact: true }).tap();
  await page.getByRole('button', { name: 'STAMP 1', exact: true }).tap();
  await page.getByRole('button', { name: 'STAMP 4', exact: true }).tap();
  await page.getByRole('button', { name: 'POST', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('15');
  await page.getByRole('button', { name: 'UNDO', exact: true }).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
