import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-funicular-dispatcher.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, controls = [];
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  const state = { score: 0, elapsed: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state, colors: { mint:'#9ee6bd', yellow:'#f4d69a', white:'#fff', muted:'#aac0ce' },
    art: { base(){}, R(){}, O(){}, L(){}, T(){}, panel(){} },
    controls(value){ controls = value; }, beep(){},
    addScore(n=1){ state.score += n; },
    finish(won, message){ state.ended = true; result.outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const game = factory(api); game.init();
  return { game, state, result, metadata, controls };
}
function setDelay(run, target) {
  while (run.state.delay < target) run.game.action('delay-up');
  while (run.state.delay > target) run.game.action('delay-down');
}

test('registers the funicular dispatch puzzle and touch controls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Funicular Dispatcher');
  expect(run.metadata[1]).toBe('strategy');
  expect(run.controls).toHaveLength(4);
});

test('all three timed meets clear the passing loop for 60 points', () => {
  const run = boot();
  for (const delay of [0, 12, 8]) {
    setDelay(run, delay);
    run.game.action('dispatch');
  }
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});

test('unsafe dispatches count toward three-miss failure', () => {
  const run = boot();
  for (let i = 0; i < 3; i++) {
    setDelay(run, 20);
    run.game.action('dispatch');
  }
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('departure delay stays within zero and twenty seconds', () => {
  const run = boot();
  for (let i = 0; i < 25; i++) run.game.action('delay-up');
  expect(run.state.delay).toBe(20);
  for (let i = 0; i < 25; i++) run.game.action('delay-down');
  expect(run.state.delay).toBe(0);
});

test('restart restores the first route, delay, score and timer', () => {
  const run = boot();
  setDelay(run, 12);
  run.game.action('dispatch');
  run.game.action('restart');
  expect(run.state.stage).toBe(0);
  expect(run.state.delay).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.misses).toBe(0);
  expect(run.state.remaining).toBe(105);
  expect(run.state.t).toBe(105);
  expect(run.state.ended).toBe(false);
});

test('timeout ends an unfinished dispatch shift', () => {
  const run = boot();
  run.game.update(105);
  expect(run.state.t).toBe(0);
  expect(run.result.outcome?.won).toBe(false);
});

test('320px Android touchscreen dispatches all three meets', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Funicular Dispatcher');
  await page.getByRole('button', { name: 'Play Pocket Funicular Dispatcher', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Funicular Dispatcher');
  for (const delay of [0, 12, 8]) {
    for (let i = 0; i < delay; i++) await page.getByRole('button', { name: 'DELAY +', exact: true }).tap();
    await page.getByRole('button', { name: 'DISPATCH CARS', exact: true }).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
