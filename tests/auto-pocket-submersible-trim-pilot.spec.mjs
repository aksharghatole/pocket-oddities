import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-submersible-trim-pilot.js', import.meta.url), 'utf8');

function setup() {
  let metadata, factory, result = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    colors: { yellow: '#ffe18d', mint: '#79efc4', white: '#f7f7ff', pink: '#ff7884', muted: '#9faecc' },
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(name => [name, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) {
      if (state.ended) return;
      state.ended = true;
      result = { won, message };
    }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, api, metadata, result: () => result };
}

function solve(g) {
  g.game.action('ballast-up');
  g.game.action('thrust-down');
  g.game.action('lock');
  g.game.action('ballast-up');
  g.game.action('ballast-up');
  g.game.action('thrust-up');
  g.game.action('lock');
  g.game.action('ballast-down');
  g.game.action('thrust-up');
  g.game.action('thrust-up');
  g.game.action('lock');
}

test('registers a three-dive trim strategy with six thumb controls', () => {
  const g = setup();
  g.game.draw();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Submersible Trim Pilot', 'strategy']);
  expect(g.api.buttons.map(button => button[1])).toEqual(['ballast-down', 'ballast-up', 'thrust-down', 'thrust-up', 'lock', 'restart']);
});

test('correct ballast and thrust profiles complete all dives for 60 points', () => {
  const g = setup();
  solve(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.dive).toBe(3);
  expect(g.state.score).toBe(60);
});

test('locking an incorrect trim costs an error but does not advance', () => {
  const g = setup();
  g.game.action('lock');
  expect(g.state.errors).toBe(1);
  expect(g.state.dive).toBe(0);
  expect(g.state.score).toBe(0);
});

test('three unstable locks abort the expedition', () => {
  const g = setup();
  for (let i = 0; i < 3; i++) g.game.action('lock');
  expect(g.result()?.won).toBe(false);
  expect(g.state.errors).toBe(3);
});

test('ballast and thrust controls stay within their physical limits', () => {
  const g = setup();
  for (let i = 0; i < 8; i++) g.game.action('ballast-down');
  for (let i = 0; i < 8; i++) g.game.action('thrust-up');
  expect(g.state.ballast).toBe(0);
  expect(g.state.thrust).toBe(4);
});

test('restart restores the first dive, controls, timer and score', () => {
  const g = setup();
  g.game.action('ballast-up');
  g.game.action('lock');
  g.game.action('restart');
  expect(g.state.dive).toBe(0);
  expect(g.state.ballast).toBe(2);
  expect(g.state.thrust).toBe(2);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(105);
  expect(g.state.score).toBe(0);
  expect(g.state.ended).toBe(false);
});

test('timer and explicit timeout end an unfinished dive', () => {
  const timed = setup();
  timed.game.update(106);
  expect(timed.result()?.won).toBe(false);
  const expired = setup();
  expired.game.timeout();
  expect(expired.result()?.won).toBe(false);
});

test('compact Android touchscreen completes all three dives with real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Submersible Trim Pilot');
  await page.getByRole('button', { name: 'Play Pocket Submersible Trim Pilot', exact: true }).tap();

  await page.getByRole('button', { name: 'BALLAST +', exact: true }).tap();
  await page.getByRole('button', { name: 'THRUST −', exact: true }).tap();
  await page.getByRole('button', { name: 'LOCK TRIM', exact: true }).tap();

  await page.getByRole('button', { name: 'BALLAST +', exact: true }).tap();
  await page.getByRole('button', { name: 'BALLAST +', exact: true }).tap();
  await page.getByRole('button', { name: 'THRUST +', exact: true }).tap();
  await page.getByRole('button', { name: 'LOCK TRIM', exact: true }).tap();

  await page.getByRole('button', { name: 'BALLAST −', exact: true }).tap();
  await page.getByRole('button', { name: 'THRUST +', exact: true }).tap();
  await page.getByRole('button', { name: 'THRUST +', exact: true }).tap();
  await page.getByRole('button', { name: 'LOCK TRIM', exact: true }).tap();

  await expect(page.locator('#score')).toHaveText('60');
});
