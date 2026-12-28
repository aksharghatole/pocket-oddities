import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-chromatography-lab.js', import.meta.url), 'utf8');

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

function solveAll(g) {
  g.game.action('run');
  g.game.action('strength-up');
  g.game.action('strength-up');
  g.game.action('run');
  g.game.action('strength-down');
  g.game.action('run');
}

test('registers the chromatography puzzle and four accessible controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Chromatography Lab', 'puzzle']);
  expect(g.buttons.map(row => row[1])).toEqual(['strength-down', 'strength-up', 'run', 'restart']);
  expect(() => g.game.draw()).not.toThrow();
});

test('separates all three mystery inks for exactly 60 points', () => {
  const g = boot();
  solveAll(g);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('three unsuccessful strips end the lab without awarding points', () => {
  const g = boot();
  g.game.action('strength-down');
  g.game.action('run');
  g.game.action('run');
  g.game.action('run');
  expect(g.state.misses).toBe(3);
  expect(g.state.score).toBe(0);
  expect(g.outcome()?.won).toBe(false);
});

test('solvent strength stays within the available range', () => {
  const g = boot();
  for (let i = 0; i < 10; i++) g.game.action('strength-down');
  expect(g.state.solvent).toBe(0);
  for (let i = 0; i < 10; i++) g.game.action('strength-up');
  expect(g.state.solvent).toBe(4);
});

test('restart restores the first sample and clears score and misses', () => {
  const g = boot();
  g.game.action('run');
  g.game.action('strength-down');
  g.game.action('run');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.solvent).toBe(2);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the lab and unknown or post-finish actions are ignored', () => {
  const g = boot();
  g.game.action('unknown');
  expect(g.state.misses).toBe(0);
  g.game.timeout();
  expect(g.outcome()?.won).toBe(false);
  g.game.action('run');
  expect(g.state.score).toBe(0);
});

test('compact Android touchscreen completes all three solvent calibrations', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Chromatography Lab');
  await page.getByRole('button', { name: 'Play Pocket Chromatography Lab', exact: true }).tap();
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();
  await tap('RUN STRIP');
  await expect(page.locator('#score')).toHaveText('20');
  await tap('SOLVENT +'); await tap('SOLVENT +'); await tap('RUN STRIP');
  await expect(page.locator('#score')).toHaveText('40');
  await tap('SOLVENT −'); await tap('RUN STRIP');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
