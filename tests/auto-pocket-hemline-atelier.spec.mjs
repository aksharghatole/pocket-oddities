import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-hemline-atelier.js', import.meta.url), 'utf8');
function setup() {
  let metadata, factory;
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(k => [k, () => {}])),
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, game, state, api };
}
function setLength(run, target) {
  while (run.state.cutLength < target) run.game.action(target - run.state.cutLength >= 5 ? 'plus-five' : 'plus-one');
  while (run.state.cutLength > target) run.game.action(run.state.cutLength - target >= 5 ? 'minus-five' : 'minus-one');
  run.game.action('cut');
}
test('registers a touch-first tailoring puzzle with six controls', () => {
  const r = setup();
  expect(r.metadata.slice(0, 2)).toEqual(['Pocket Hemline Atelier', 'puzzle']);
  expect(r.api.buttons.map(b => b[1])).toEqual(['minus-five', 'minus-one', 'plus-one', 'plus-five', 'cut', 'restart']);
  expect(r.state.remaining).toBe(110);
  expect(() => r.game.draw()).not.toThrow();
});
test('calculates allowances and cuts all three panels for a 60-point win', () => {
  const r = setup();
  setLength(r, 45);
  expect(r.state.order).toBe(1);
  setLength(r, 72);
  expect(r.state.order).toBe(2);
  setLength(r, 130);
  expect(r.api.result.won).toBe(true);
  expect(r.state.score).toBe(60);
});
test('rejects a short or overlong panel and resets to the finished measurement', () => {
  const r = setup();
  r.game.action('plus-five');
  r.game.action('cut');
  expect(r.state.mistakes).toBe(1);
  expect(r.state.cutLength).toBe(42);
  r.game.action('minus-one');
  r.game.action('cut');
  expect(r.state.mistakes).toBe(2);
});
test('three incorrect cuts close the atelier', () => {
  const r = setup();
  for (let i = 0; i < 3; i++) r.game.action('cut');
  expect(r.api.result.won).toBe(false);
  expect(r.state.mistakes).toBe(3);
});
test('restart restores the first order, score, mistakes and timer', () => {
  const r = setup();
  setLength(r, 45);
  r.game.action('restart');
  expect(r.state.order).toBe(0);
  expect(r.state.score).toBe(0);
  expect(r.state.mistakes).toBe(0);
  expect(r.state.cutLength).toBe(42);
  expect(r.state.remaining).toBe(110);
});
test('timer ends the shift at 110 seconds', () => {
  const r = setup();
  for (let i = 0; i < 440; i++) r.game.update(0.25);
  expect(r.api.result.won).toBe(false);
  expect(r.state.remaining).toBe(0);
});
test('canvas controls adjust fabric length and cut the panel', () => {
  const r = setup();
  r.game.tap(220, 320);
  r.game.tap(220, 320);
  
  expect(r.state.cutLength).toBe(44);
  r.game.tap(180, 400);
  expect(r.state.mistakes).toBe(1);
});
test('compact Android touchscreen completes three tailored orders', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Hemline Atelier');
  await page.getByRole('button', { name: 'Play Pocket Hemline Atelier', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'CUT PANEL' })).toBeVisible();
  for (const [plus, plusCount, minus, minusCount] of [
    ['+1 CM', 3, '−1 CM', 0],
    ['+5 CM', 1, '−1 CM', 1],
    ['+5 CM', 2, '−1 CM', 0]
  ]) {
    for (let i = 0; i < plusCount; i++) await page.getByRole('button', { name: plus, exact: true }).tap();
    for (let i = 0; i < minusCount; i++) await page.getByRole('button', { name: minus, exact: true }).tap();
    await page.getByRole('button', { name: 'CUT PANEL', exact: true }).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
