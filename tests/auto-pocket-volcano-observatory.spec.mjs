import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-volcano-observatory.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, outcome = null;
  const state = { score: 0, elapsed: 0 };
  const buttons = [];
  const api = {
    state, colors: { white: '#fff' },
    art: Object.fromEntries(['base', 'R', 'T', 'O'].map(k => [k, () => {}])),
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } }
  }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, buttons, metadata, outcome: () => outcome };
}

test('registers the observatory with three alert-tier controls and a timer', () => {
  const run = create();
  expect(run.metadata.slice(0, 2)).toEqual(['Pocket Volcano Observatory', 'strategy']);
  expect(run.buttons.map(row => row[1])).toEqual(['baseline', 'watch', 'warning', 'restart']);
  expect(run.state.remaining).toBe(110);
  expect(() => run.game.draw()).not.toThrow();
});

test('classifies quiet, rising and pronounced fictional signals for 60 points', () => {
  const run = create();
  run.game.action('baseline');
  expect(run.state.round).toBe(1);
  run.game.action('watch');
  expect(run.state.round).toBe(2);
  run.game.action('warning');
  expect(run.state.round).toBe(3);
  expect(run.state.score).toBe(60);
  expect(run.outcome()?.won).toBe(true);
});

test('three incorrect alert tiers end the shift', () => {
  const run = create();
  run.game.action('warning');
  run.game.action('watch');
  run.game.action('warning');
  expect(run.state.errors).toBe(3);
  expect(run.state.score).toBe(0);
  expect(run.outcome()?.won).toBe(false);
});

test('incorrect classifications do not advance the current station', () => {
  const run = create();
  run.game.action('watch');
  expect(run.state.round).toBe(0);
  expect(run.state.errors).toBe(1);
  run.game.action('baseline');
  expect(run.state.round).toBe(1);
  expect(run.state.score).toBe(20);
});

test('restart restores station, score, errors and timer', () => {
  const run = create();
  run.game.action('baseline');
  run.game.action('warning');
  run.game.action('restart');
  expect(run.state.round).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.errors).toBe(0);
  expect(run.state.remaining).toBe(110);
  expect(run.state.ended).toBe(false);
});

test('timeout ends the shift and ended games ignore classifications', () => {
  const run = create();
  run.game.update(111);
  expect(run.outcome()?.won).toBe(false);
  run.game.action('baseline');
  expect(run.state.round).toBe(0);
  run.game.action('restart');
  expect(run.state.ended).toBe(false);
  run.game.timeout();
  expect(run.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all monitoring stations using real taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Volcano Observatory');
  await page.getByRole('button', { name: 'Play Pocket Volcano Observatory', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Volcano Observatory');
  const tap = async label => page.getByRole('button', { name: label, exact: true }).tap();
  await tap('BASELINE');
  await expect(page.locator('#score')).toHaveText('20');
  await tap('WATCH');
  await expect(page.locator('#score')).toHaveText('40');
  await tap('WARNING');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
