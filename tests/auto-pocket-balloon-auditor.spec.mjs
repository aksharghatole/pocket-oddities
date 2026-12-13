import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-balloon-auditor.js', import.meta.url), 'utf8');

function createGame() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register: (m, create) => { metadata = m; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, T() {} },
    controls: buttons => { api.buttons = buttons; },
    addScore: amount => { state.score += amount; },
    beep() {},
    finish: (won, message) => { api.result = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

test('registers hold, vent, and seal controls', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 3)).toEqual(['Pocket Balloon Auditor', 'reflex', '🎈']);
  expect(run.api.buttons.map(button => button[1])).toEqual(['pump', 'vent', 'seal']);
});

test('calibrates all five envelopes at exact target volume', () => {
  const run = createGame();
  for (const target of [14, 20, 25, 18, 22]) {
    for (let i = 0; i < target; i++) run.game.action('pump');
    run.game.action('seal');
  }
  expect(run.state.calibrated).toBe(5);
  expect(run.state.score).toBe(100);
  expect(run.api.result.won).toBe(true);
});

test('continuous touch pressure grows only while the pump is held', () => {
  const run = createGame();
  run.game.down(180, 370);
  run.game.update(0.5);
  run.game.up();
  run.game.update(1);
  expect(run.state.volume).toBe(4);
  expect(run.state.pumping).toBe(false);
});

test('vent trims volume and three bad seals end the shift', () => {
  const run = createGame();
  for (let i = 0; i < 8; i++) run.game.action('pump');
  run.game.action('vent');
  expect(run.state.volume).toBe(6.5);
  run.game.action('seal');
  run.game.action('seal');
  run.game.action('seal');
  expect(run.state.ended).toBe(true);
  expect(run.api.result.won).toBe(false);
});

test('an over-inflated balloon pops, but the next envelope remains playable', () => {
  const run = createGame();
  run.game.down(180, 370);
  run.game.update(2.5);
  expect(run.state.pops).toBe(1);
  expect(run.state.round).toBe(0);
  expect(run.state.volume).toBe(0);
  expect(run.state.pumping).toBe(false);
});

test('draws active and finished envelopes without missing art calls', () => {
  const run = createGame();
  run.game.draw();
  for (let i = 0; i < 14; i++) run.game.action('pump');
  run.game.action('seal');
  run.game.draw();
  expect(run.state.round).toBe(1);
});

test('Android touch puffs the rendered balloon on a scaled canvas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Balloon Auditor');
  await page.getByRole('button', { name: 'Play Pocket Balloon Auditor', exact: true }).tap();
  const canvas = page.locator('#arena');
  const before = await canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data));
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  await canvas.tap({ position: { x: bounds.width * 55 / 360, y: bounds.height * 365 / 450 } });
  await expect.poll(() => canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data))).not.toEqual(before);
});
