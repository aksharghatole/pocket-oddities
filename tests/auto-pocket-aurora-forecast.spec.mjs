import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-aurora-forecast.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const art = Object.fromEntries(['base','R','O','T','panel'].map(k => [k, () => {}]));
  const controls = [];
  const game = factory({ state, art, controls(value) { controls.splice(0, controls.length, ...value); },
    addScore(n) { state.score += n; }, finish(won) { state.ended = true; outcome = won; } });
  game.init();
  return { game, state, metadata, controls, outcome: () => outcome };
}

test('registers a three-station aurora forecast with accessible choices', () => {
  const { game, metadata, controls } = boot();
  expect(metadata[0]).toBe('Pocket Aurora Forecast');
  expect(controls).toHaveLength(3);
  expect(controls.map(item => item[1])).toEqual(['station-0', 'station-1', 'station-2']);
  expect(() => game.draw()).not.toThrow();
});

test('selects the clearest station in all three forecasts for 60 points', () => {
  const { game, state, outcome } = boot();
  game.action('station-1');
  expect(state.score).toBe(20);
  expect(state.round).toBe(1);
  game.action('station-0');
  expect(state.score).toBe(40);
  expect(state.round).toBe(2);
  game.action('station-2');
  expect(state.score).toBe(60);
  expect(outcome()).toBe(true);
});

test('wrong forecasts count as misses without advancing the round', () => {
  const { game, state } = boot();
  game.action('station-0');
  expect(state.misses).toBe(1);
  expect(state.round).toBe(0);
  expect(state.score).toBe(0);
});

test('three incorrect forecasts end the watch', () => {
  const { game, state, outcome } = boot();
  game.action('station-0');
  game.action('station-0');
  game.action('station-0');
  expect(state.misses).toBe(3);
  expect(outcome()).toBe(false);
});

test('timer ends the watch and invalid or post-finish actions are ignored', () => {
  const { game, state, outcome } = boot();
  game.action('not-a-station');
  expect(state.misses).toBe(0);
  game.update(106);
  expect(outcome()).toBe(false);
  expect(state.remaining).toBe(0);
  game.action('station-1');
  expect(state.score).toBe(0);
});

test('compact Android touchscreen completes all forecasts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Aurora Forecast');
  await page.getByRole('button', { name: 'Play Pocket Aurora Forecast', exact: true }).tap();
  await page.getByRole('button', { name: 'PINE RIDGE · 62° · 20% CLOUD', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button', { name: 'HARBOR · 55° · 20% CLOUD', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button', { name: 'FELL SUMMIT · 68° · 5% CLOUD', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
