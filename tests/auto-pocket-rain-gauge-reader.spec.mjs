import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-rain-gauge-reader.js', import.meta.url), 'utf8');
function create() {
  let metadata;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  let factory;
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const result = { outcome: null };
  const api = {
    state,
    colors: { mint:'#79efc4', yellow:'#ffe18d', white:'#f7f7ff' },
    art: { base(){}, R(){}, O(){}, L(){}, T(){}, panel(){} },
    controls(){}, beep(){},
    addScore(n = 1) { state.score += n; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, result, metadata };
}
function tapReading(game, mm) {
  game.tap(180, 360 - mm * 8);
  game.action('record');
}

test('registers the rain gauge reader and its three samples', () => {
  const run = create();
  expect(run.metadata[0]).toBe('Pocket Rain Gauge Reader');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('nearest 0.5 mm');
});

test('accurate meniscus readings complete all samples for 60 points', () => {
  const run = create();
  tapReading(run.game, 13.5);
  tapReading(run.game, 21);
  tapReading(run.game, 7.5);
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});

test('three inaccurate readings end the field session', () => {
  const run = create();
  tapReading(run.game, 5);
  tapReading(run.game, 5);
  tapReading(run.game, 5);
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('tap selection snaps to half millimetres and clear removes it', () => {
  const run = create();
  run.game.tap(180, 360 - 13.74 * 8);
  expect(run.state.reading).toBe(13.5);
  run.game.action('clear');
  expect(run.state.reading).toBeNull();
});

test('outside taps and missing readings cannot be recorded', () => {
  const run = create();
  run.game.tap(40, 200);
  run.game.action('record');
  expect(run.state.reading).toBeNull();
  expect(run.state.misses).toBe(0);
});


test('restart resets progress, misses, score and selected reading', () => {
  const run = create();
  tapReading(run.game, 13.5);
  tapReading(run.game, 5);
  expect(run.state.level).toBe(1);
  expect(run.state.misses).toBe(1);
  run.game.action('restart');
  expect(run.state.level).toBe(0);
  expect(run.state.misses).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.reading).toBeNull();
  expect(run.state.ended).toBe(false);
});

test('timeout ends an unfinished field session', () => {
  const run = create();
  run.game.timeout();
  expect(run.result.outcome?.won).toBe(false);
});

test('320px Android touchscreen can record all three readings', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Rain Gauge Reader');
  await page.getByRole('button', { name: 'Play Pocket Rain Gauge Reader', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Rain Gauge Reader');
  const canvas = page.locator('#arena');
  for (const mm of [13.5, 21, 7.5]) {
    await canvas.scrollIntoViewIfNeeded();
    const bounds = await canvas.boundingBox();
    await page.touchscreen.tap(bounds.x + bounds.width * 0.5, bounds.y + bounds.height * ((360 - mm * 8) / 450));
    await page.getByRole('button', { name: 'RECORD READING', exact: true }).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
test('gauge endpoints remain bounded from zero through thirty millimetres', () => {
  const run = create();
  run.game.tap(180, 120);
  expect(run.state.reading).toBe(30);
  run.game.tap(180, 360);
  expect(run.state.reading).toBe(0);
  run.game.tap(180, 115);
  expect(run.state.reading).toBe(0);
});
