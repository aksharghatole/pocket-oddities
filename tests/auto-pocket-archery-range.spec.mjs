import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../game-packs/auto-pocket-archery-range.js', import.meta.url), 'utf8');
function start() {
  let metadata, factory, controls;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base() {}, R() {}, O() {}, L() {}, T() {} }, colors: {},
    addScore(n = 1) { state.score += n; },
    finish(won, message) { api.result = won; state.ended = true; state.message = message; },
    beep() {}, controls(value) { controls = value; }
  };
  const game = factory(api); game.init();
  return { game, state, api, metadata, controls };
}
function clearLane(game, state, aim, elevation) {
  while (state.aim > aim) game.action('aim-left');
  while (state.aim < aim) game.action('aim-right');
  while (state.elevation > elevation) game.action('elevation-down');
  while (state.elevation < elevation) game.action('elevation-up');
  game.action('release');
}
test('three wind and elevation solutions complete the range for 60 points', () => {
  const { game, state, api, metadata, controls } = start();
  expect(metadata[0]).toBe('Pocket Archery Range');
  expect(controls.map(c => c[1])).toEqual(['aim-left','aim-right','elevation-down','elevation-up','release','restart']);
  clearLane(game,state,-1,2); expect(state.round).toBe(1);
  clearLane(game,state,1,1); expect(state.round).toBe(2);
  clearLane(game,state,-2,3);
  expect(state.score).toBe(60); expect(api.result).toBe(true);
});
test('wrong windage can be corrected without losing the lane', () => {
  const { game, state } = start();
  game.action('release'); expect(state.misses).toBe(1); expect(state.round).toBe(0);
  clearLane(game,state,-1,2); expect(state.round).toBe(1); expect(state.score).toBe(20);
});
test('three misses end the session and actions stop after failure', () => {
  const { game, state, api } = start();
  game.action('release'); game.action('release'); game.action('release');
  expect(state.misses).toBe(3); expect(api.result).toBe(false);
  game.action('aim-left'); expect(state.aim).toBe(0);
  game.action('restart'); expect(state.ended).toBe(false); expect(state.score).toBe(0);
  expect(state.misses).toBe(0); expect(state.round).toBe(0);
});
test('aim and elevation stay within bounds; restart and timeout work', () => {
  const { game, state, api } = start();
  for(let i=0;i<8;i++)game.action('aim-left');
  for(let i=0;i<8;i++)game.action('elevation-down');
  expect(state.aim).toBe(-3); expect(state.elevation).toBe(0);
  game.action('restart'); expect(state.aim).toBe(0); expect(state.elevation).toBe(1);
  expect(state.round).toBe(0); game.timeout(); expect(api.result).toBe(false);
});
test('Pocket Archery Range accepts real touch controls on a compact Android viewport', async ({ page }) => {
  await page.setViewportSize({width:320,height:680}); await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Archery Range');
  await page.getByRole('button',{name:'Play Pocket Archery Range',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Archery Range');
  await page.getByRole('button',{name:'AIM LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'ELEVATION UP',exact:true}).tap();
  await page.getByRole('button',{name:'RELEASE ARROW',exact:true}).tap();
  await expect(page.locator('#score')).toContainText('20');
  await expect(page.locator('#arena')).toBeVisible();
});
