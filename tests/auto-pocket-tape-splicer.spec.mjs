import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-tape-splicer.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  const state = { score: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, L() {}, T() {} },
    controls() {},
    beep() {},
    addScore(points) { state.score += points; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { metadata, game, state, result };
}

function choose(game, row) { game.tap(180, 151 + row * 57); }

test('registers the waveform splice puzzle and its clean-join rule', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Tape Splicer');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('heights match');
  run.game.draw();
});

test('five clean joins repair the cassette', () => {
  const run = boot();
  for (const row of [1, 3, 2, 1, 0]) choose(run.game, row);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.repairs).toBe(5);
  expect(run.state.score).toBe(100);
});

test('a bad splice stays on the same clip and three clicks lose the session', () => {
  const run = boot();
  choose(run.game, 0);
  expect(run.state.round).toBe(0);
  expect(run.state.misses).toBe(1);
  choose(run.game, 2);
  choose(run.game, 3);
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.misses).toBe(3);
});

test('taps outside the splice rows are ignored', () => {
  const run = boot();
  run.game.tap(180, 121);
  run.game.tap(349, 151);
  expect(run.state.repairs).toBe(0);
  expect(run.state.misses).toBe(0);
});

test('compact Android touch selects a clean splice row', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Tape Splicer');
  await page.getByRole('button', { name: 'Play Pocket Tape Splicer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tape Splicer');
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game arena was not laid out');
  await canvas.tap({ position: { x: box.width * 180 / 360, y: box.height * 208 / 450 } });
  await expect(page.locator('#score')).toHaveText('20');
});
