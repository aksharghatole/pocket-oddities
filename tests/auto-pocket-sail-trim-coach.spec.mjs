import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-sail-trim-coach.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata, outcome;
  const state = { score: 0, ended: false };
  const buttons = [];
  const art = Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}]));
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } }
  }, { timeout: 1000 });
  const game = factory({
    state, art,
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(amount = 1) { state.score += amount; },
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  });
  game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}

function solve(g) {
  g.game.action('angle-down'); g.game.action('trim'); // 20°
  g.game.action('angle-up'); g.game.action('angle-up'); g.game.action('angle-up');
  g.game.action('trim'); // 35°
  g.game.action('angle-up'); g.game.action('angle-up'); g.game.action('angle-up'); g.game.action('angle-up');
  g.game.action('trim'); // 50°
}

test('registers the sail-trim game with four accessible controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Sail Trim Coach', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual(['angle-down', 'angle-up', 'trim', 'restart']);
  expect(() => g.game.draw()).not.toThrow();
});

test('trims all three changing wind legs for exactly 60 points', () => {
  const g = boot();
  solve(g);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('three incorrect trims end the session without advancing the leg', () => {
  const g = boot();
  g.game.action('angle-down');
  g.game.action('trim');
  g.game.action('trim');
  g.game.action('trim');
  expect(g.state.misses).toBe(3);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.outcome()?.won).toBe(false);
});

test('sail angle remains bounded from zero to sixty degrees', () => {
  const g = boot();
  for (let i = 0; i < 20; i++) g.game.action('angle-down');
  expect(g.state.sailAngle).toBe(0);
  for (let i = 0; i < 20; i++) g.game.action('angle-up');
  expect(g.state.sailAngle).toBe(60);
});

test('restart clears progress and timeout ends the training session', () => {
  const g = boot();
  g.game.action('angle-down');
  g.game.action('trim');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.sailAngle).toBe(30);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.ended).toBe(false);
  g.game.timeout();
  expect(g.outcome()?.won).toBe(false);
});

test('ignores unknown and post-finish actions', () => {
  const g = boot();
  g.game.action('unknown');
  expect(g.state.misses).toBe(0);
  g.game.timeout();
  g.game.action('trim');
  expect(g.state.score).toBe(0);
});

test('compact Android touchscreen completes all three sail-trim legs', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Sail Trim Coach');
  await page.getByRole('button', { name: 'Play Pocket Sail Trim Coach', exact: true }).tap();
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();
  await tap('SAIL − 5°'); await tap('TRIM & SAIL');
  await expect(page.locator('#score')).toHaveText('20');
  for (let i = 0; i < 3; i++) await tap('SAIL + 5°');
  await tap('TRIM & SAIL');
  await expect(page.locator('#score')).toHaveText('40');
  for (let i = 0; i < 4; i++) await tap('SAIL + 5°');
  await tap('TRIM & SAIL');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
