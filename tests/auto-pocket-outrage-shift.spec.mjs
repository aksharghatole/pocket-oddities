import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-outrage-shift.js', import.meta.url), 'utf8');

function createGame() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register: (m, create) => { metadata = m; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  const api = {
    state,
    art: {
      base() {}, R() {}, T() {},
      meter: (label, value, max, x, y, color, width) => {
        if (typeof label !== 'string' || !Number.isFinite(value) || !Number.isFinite(max) || !Number.isFinite(x) || !Number.isFinite(y) || typeof color !== 'string' || !Number.isFinite(width)) throw new Error('Invalid meter arguments');
      }
    },
    colors: {},
    controls: buttons => { api.buttons = buttons; },
    addScore: amount => { state.score += amount; },
    beep() {},
    finish: (won, message) => { api.result = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

test('registers three choices with a compact social-feed goal', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 3)).toEqual(['Pocket Outrage Shift', 'strategy', '📵']);
  expect(run.api.buttons.map(button => button[1])).toEqual(['boost', 'check', 'offline']);
  expect(run.state.credibility).toBe(8);
});

test('a balanced shift wins only after all seven posts', () => {
  const run = createGame();
  for (const action of ['boost', 'check', 'boost', 'check', 'boost', 'boost', 'check']) run.game.action(action);
  expect(run.state.post).toBe(7);
  expect(run.state.reach).toBe(68);
  expect(run.state.credibility).toBe(5);
  expect(run.state.backlash).toBe(3);
  expect(run.api.result.won).toBe(true);
});

test('logging off restores trust and cools backlash without gaining reach', () => {
  const run = createGame();
  run.game.action('boost');
  run.game.action('offline');
  expect(run.state.reach).toBe(19);
  expect(run.state.credibility).toBe(6);
  expect(run.state.backlash).toBe(0);
  expect(run.state.post).toBe(2);
});

test('a reckless shift can lose the account before the queue ends', () => {
  const run = createGame();
  for (let i = 0; i < 5; i++) run.game.action('boost');
  expect(run.state.ended).toBe(true);
  expect(run.api.result.won).toBe(false);
  expect(run.state.post).toBe(5);
});

test('ignores unknown actions and accepts canvas touch-zone choices', () => {
  const run = createGame();
  run.game.action('share');
  expect(run.state.post).toBe(0);
  run.game.tap(60, 365);
  expect(run.state.actions[0]).toBe('boost');
  expect(run.state.post).toBe(1);
});

test('draws each feed state and the final result without missing art helpers', () => {
  const run = createGame();
  run.game.draw();
  for (const action of ['boost', 'check', 'offline', 'check', 'boost', 'offline', 'check']) {
    run.game.action(action);
    run.game.draw();
  }
  expect(run.api.result).toBeTruthy();
});

test('Android touch advances the feed through the drawn BOOST control', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Outrage Shift');
  await page.getByRole('button', { name: 'Play Pocket Outrage Shift', exact: true }).tap();
  const canvas = page.locator('#arena');
  const before = await canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data));
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  await canvas.tap({ position: { x: bounds.width * 70 / 360, y: bounds.height * 365 / 450 } });
  await expect.poll(() => canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data))).not.toEqual(before);
});
