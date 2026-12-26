import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-airship-mooring.js', import.meta.url), 'utf8');
const plans = [
  [['bow-up'], ['stern-down']],
  [['bow-down', 'bow-down'], ['stern-up', 'stern-up'], ['port-up'], ['starboard-down']],
  [['port-down'], ['port-down'], ['starboard-up'], ['starboard-up']]
];

function boot() {
  let metadata, factory, result = null, buttons = [];
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}])),
    controls(rows) { buttons = rows; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; result = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, metadata, buttons, result: () => result };
}

function tune(g, actions) { for (const action of actions) g.game.action(action); }
function solve(g) {
  for (const plan of plans) {
    for (const group of plan) tune(g, group);
    g.game.action('test');
  }
}

test('registers the mooring game and accessible touch controls', () => {
  const g = boot();
  g.game.draw();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Airship Mooring', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual([
    'bow-down', 'bow-up', 'stern-down', 'stern-up', 'port-down',
    'port-up', 'starboard-down', 'starboard-up', 'test', 'restart'
  ]);
});

test('balances all three dockings for 60 points', () => {
  const g = boot();
  solve(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.dock).toBe(3);
});

test('unsafe mooring checks count faults and the third ends the shift', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) g.game.action('test');
  expect(g.state.faults).toBe(3);
  expect(g.result()?.won).toBe(false);
});

test('line tension cannot go below zero or above four', () => {
  const g = boot();
  for (let i = 0; i < 12; i++) g.game.action('bow-down');
  expect(g.state.tension[0]).toBe(0);
  for (let i = 0; i < 12; i++) g.game.action('bow-up');
  expect(g.state.tension[0]).toBe(4);
});

test('timeout fails and restart restores the first dock', () => {
  const g = boot();
  g.game.update(105);
  expect(g.result()?.won).toBe(false);
  g.game.action('restart');
  expect(g.state.dock).toBe(0);
  expect(g.state.tension).toEqual([2, 2, 2, 2]);
  expect(g.state.faults).toBe(0);
  expect(g.state.ended).toBe(false);
});

test('compact Android touchscreen completes every docking using actual taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Airship Mooring');
  await page.getByRole('button', { name: 'Play Pocket Airship Mooring', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Airship Mooring');
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();
  for (const plan of [
    [['BOW +'], ['STERN −']],
    [['BOW −', 'BOW −'], ['STERN +', 'STERN +'], ['PORT +'], ['STARBOARD −']],
    [['PORT −', 'PORT −'], ['STARBOARD +', 'STARBOARD +']]
  ]) {
    for (const group of plan) for (const name of group) await tap(name);
    await tap('TEST MOORING');
  }
  await expect(page.locator('#game-controls')).toContainText('RESTART');
});
