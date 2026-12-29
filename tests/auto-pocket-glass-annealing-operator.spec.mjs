import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-glass-annealing-operator.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata, outcome;
  const state = { score: 0, elapsed: 0, ended: false };
  const buttons = [];
  const window = { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const art = Object.fromEntries(['base', 'R', 'O', 'L', 'T', 'panel'].map(key => [key, () => {}]));
  const api = {
    state, art, colors: {},
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(points = 1) { state.score += points; },
    beep() {},
    finish(won, message) { if (!state.ended) { state.ended = true; outcome = { won, message }; } }
  };
  const game = factory(api);
  game.init();
  return { game, state, buttons, metadata, outcome: () => outcome };
}

function press(game, name) { game.action(name); }

test('registers one annealing game with six usable controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Glass Annealing Operator', 'strategy']);
  expect(g.buttons.map(row => row[0])).toEqual(['HOLD −', 'HOLD +', 'COOL −', 'COOL +', 'TEST CYCLE', 'RESTART']);
  expect(() => g.game.draw()).not.toThrow();
});

test('tunes all three glass schedules and earns 60 points', () => {
  const g = boot();
  press(g.game, 'test');
  press(g.game, 'hold-up');
  press(g.game, 'cool-down');
  press(g.game, 'cool-down');
  press(g.game, 'test');
  press(g.game, 'hold-up');
  for (let i = 0; i < 5; i++) press(g.game, 'cool-down');
  press(g.game, 'test');
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects unsafe cooling and fails after three bad cycles', () => {
  const g = boot();
  press(g.game, 'test'); // valid first piece
  press(g.game, 'test');
  press(g.game, 'test');
  press(g.game, 'test');
  expect(g.state.failures).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('controls respect their physical adjustment limits', () => {
  const g = boot();
  for (let i = 0; i < 20; i++) press(g.game, 'hold-down');
  for (let i = 0; i < 20; i++) press(g.game, 'cool-up');
  expect(g.state.hold).toBe(4);
  expect(g.state.cool).toBe(32);
});

test('timeout ends the shift and restart restores a clean batch', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  press(g.game, 'restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.stage).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.t).toBe(120);
});

test('completed game ignores further adjustments but keeps restart available', () => {
  const g = boot();
  press(g.game, 'test');
  press(g.game, 'hold-up');
  press(g.game, 'cool-down');
  press(g.game, 'cool-down');
  press(g.game, 'test');
  press(g.game, 'hold-up');
  for (let i = 0; i < 5; i++) press(g.game, 'cool-down');
  press(g.game, 'test');
  press(g.game, 'hold-up');
  expect(g.state.score).toBe(60);
  press(g.game, 'restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.score).toBe(0);
});

test('320px Android touchscreen tunes the batch and returns to the launcher', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Glass Annealing Operator');
  await page.getByRole('button', { name: 'Play Pocket Glass Annealing Operator', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST CYCLE', exact: true }).tap();
  await page.getByRole('button', { name: 'HOLD +', exact: true }).tap();
  await page.getByRole('button', { name: 'COOL −', exact: true }).tap();
  await page.getByRole('button', { name: 'COOL −', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST CYCLE', exact: true }).tap();
  await page.getByRole('button', { name: 'HOLD +', exact: true }).tap();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'COOL −', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST CYCLE', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
