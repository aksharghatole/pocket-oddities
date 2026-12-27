import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-firefly-census.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base(){}, R(){}, O(){}, L(){}, T(){} },
    controls(){}, addScore(n=1){ state.score += n; }, beep(){},
    finish(won, message){ state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api); game.init();
  return { metadata, state, api, game };
}

test('registers the firefly census with three habitats', () => {
  const r = create();
  expect(r.metadata[0]).toBe('Pocket Firefly Census');
  expect(r.state.meadow).toBe(0);
  expect(r.state.t).toBe(90);
});
test('correct flash counts complete all habitats for 60 points', () => {
  const r = create();
  r.game.action('count-2');
  r.game.action('count-4');
  r.game.action('count-3');
  expect(r.api.result.won).toBe(true);
  expect(r.state.score).toBe(60);
});
test('incorrect counts add errors without advancing', () => {
  const r = create();
  r.game.action('count-1');
  expect(r.state.meadow).toBe(0);
  expect(r.state.errors).toBe(1);
});
test('three incorrect counts end the survey', () => {
  const r = create();
  r.game.action('count-1');
  r.game.action('count-1');
  r.game.action('count-1');
  expect(r.api.result.won).toBe(false);
  expect(r.state.ended).toBe(true);
});
test('restart restores first habitat, score and error count', () => {
  const r = create();
  r.game.action('count-2');
  r.game.action('count-1');
  r.game.action('restart');
  expect(r.state.meadow).toBe(0);
  expect(r.state.score).toBe(0);
  expect(r.state.errors).toBe(0);
  expect(r.state.ended).toBe(false);
});
test('flash animation advances with elapsed frame time', () => {
  const r = create();
  r.game.update(0.2);
  expect(r.state.beat).toBeCloseTo(0.2);
});
test('timeout ends an unfinished census', () => {
  const r = create();
  r.game.timeout();
  expect(r.api.result.won).toBe(false);
});
test('ignores invalid actions and draws at the compact canvas size', () => {
  const r = create();
  r.game.action('count-9');
  expect(r.state.meadow).toBe(0);
  expect(r.state.errors).toBe(0);
  expect(() => r.game.draw()).not.toThrow();
});
test('Android compact touchscreen flow completes all three habitats', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Firefly Census');
  await page.getByRole('button', { name: 'Play Pocket Firefly Census', exact: true }).tap();
  await page.getByRole('button', { name: '2 FLASHES' }).tap();
  await page.getByRole('button', { name: '4 FLASHES' }).tap();
  await page.getByRole('button', { name: '3 FLASHES' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Firefly Census');
});
