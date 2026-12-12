import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-seedpod-breaker.js', import.meta.url), 'utf8');

function createGame() {
  let factory, metadata, controls;
  const window = { PocketOddities: { register: (data, build) => { metadata = data; factory = build; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {}, panel() {} },
    helpers: { clamp: (value, low, high) => Math.max(low, Math.min(high, value)) },
    controls: value => { controls = value; },
    addScore: (points = 1) => { state.score += points; },
    beep() {},
    finish: (won, message) => { state.ended = true; state.won = won; state.message = message; }
  };
  const game = factory(api);
  game.init();
  return { game, state, api, metadata, controls };
}

function crackPod(run, pod) {
  run.state.ball = { x: pod.x, y: pod.y + 22, vx: 0, vy: -100, ready: false };
  run.game.update(0.05);
}

function clearWave(run) {
  const startingWave = run.state.wave;
  let guard = 0;
  while (!run.state.ended && run.state.wave === startingWave && run.state.pods.some(pod => pod.hp > 0) && guard++ < 40) {
    const pod = run.state.pods.find(item => item.hp > 0);
    crackPod(run, pod);
  }
  expect(guard).toBeLessThan(40);
}

test('registers a three-wave arcade game with touch-friendly controls', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 3)).toEqual(['Pocket Seedpod Breaker', 'reflex', '🌱']);
  expect(run.state.pods.length).toBeGreaterThan(0);
  expect(run.controls.map(control => control[1])).toEqual(['left', 'serve', 'right']);
  expect(run.state.ball.ready).toBe(true);
});

test('touch launch and paddle movement stay inside the playfield', () => {
  const run = createGame();
  run.game.tap(900);
  expect(run.state.paddleX).toBe(316);
  expect(run.state.ball.ready).toBe(false);
  expect(run.state.ball.vy).toBeLessThan(0);
  run.game.move(-100);
  expect(run.state.paddleX).toBe(44);
  run.game.action('right');
  expect(run.state.paddleX).toBe(78);
});

test('amber shells take two hits and clear waves into a complete win', () => {
  const run = createGame();
  const amber = run.state.pods.find(pod => pod.maxHp === 2);
  expect(amber).toBeTruthy();
  crackPod(run, amber);
  expect(amber.hp).toBe(1);
  expect(run.state.score).toBe(2);
  crackPod(run, amber);
  expect(amber.hp).toBe(0);
  expect(run.state.score).toBe(12);
  for (let wave = 0; wave < 3 && !run.state.ended; wave++) clearWave(run);
  expect(run.state.ended).toBe(true);
  expect(run.state.won).toBe(true);
  expect(run.state.wave).toBe(3);
});

test('losing the sunseed costs one leaf, and four drops end the run', () => {
  const run = createGame();
  run.state.ball = { x: 180, y: 439, vx: 0, vy: 100, ready: false };
  run.game.update(0.05);
  expect(run.state.leaves).toBe(3);
  expect(run.state.ball.ready).toBe(true);
  for (let i = 0; i < 3; i++) {
    run.state.ball = { x: 180, y: 439, vx: 0, vy: 100, ready: false };
    run.game.update(0.05);
  }
  expect(run.state.ended).toBe(true);
  expect(run.state.won).toBe(false);
});

test('Android touch opens the game, launches the seed, and keeps direct paddle taps responsive', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Seedpod Breaker');
  await page.getByRole('button', { name: 'Play Pocket Seedpod Breaker', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Seedpod Breaker');
  const arena = page.locator('#arena');
  const box = await arena.boundingBox();
  await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height * 0.72);
  await expect(page.locator('#game-title')).toHaveText('Pocket Seedpod Breaker');
  const refreshed = await arena.boundingBox();
  await page.touchscreen.tap(refreshed.x + refreshed.width * 0.25, refreshed.y + refreshed.height * 0.45);
  await page.touchscreen.tap(refreshed.x + refreshed.width * 0.75, refreshed.y + refreshed.height * 0.45);
  await expect(arena).toBeVisible();
  await page.locator('#restart-btn').tap();
  await expect(arena).toBeVisible();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
