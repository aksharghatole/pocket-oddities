import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-context-collapse.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  const state = { score: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {} },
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

function verdict(game, index) { game.tap(69 + index * 108, 332); }

test('registers a research-and-verdict puzzle with the documented controls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Context Collapse');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('eight research tokens');
  expect(run.state.tokens).toBe(8);
  expect(run.state.story).toBe(0);
});

test('source notes cost one token once, and five supported verdicts finish the desk shift', () => {
  const run = boot();
  run.game.tap(180, 180);
  expect(run.state.revealed[0]).toBe(true);
  expect(run.state.tokens).toBe(7);
  run.game.tap(180, 180);
  expect(run.state.tokens).toBe(7);

  for (const answer of [0, 1, 2, 0, 1]) verdict(run.game, answer);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.story).toBe(5);
  expect(run.state.score).toBe(170);
});

test('a wrong verdict is ruled out and three wrong stories end the run', () => {
  const run = boot();
  verdict(run.game, 1); // The first story is accurate.
  expect(run.state.strikes).toBe(1);
  expect(run.state.story).toBe(0);
  expect(run.state.rejected).toEqual(['misleading']);
  verdict(run.game, 1); // A ruled-out card cannot be counted twice.
  expect(run.state.strikes).toBe(1);
  verdict(run.game, 0);
  expect(run.state.story).toBe(1);
  verdict(run.game, 0); // The second story is misleading.
  expect(run.state.strikes).toBe(2);
  verdict(run.game, 1);
  expect(run.state.story).toBe(2);
  verdict(run.game, 0); // The third story is fabricated.
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.strikes).toBe(3);
});

test('touches outside the cards and verdict row do not alter the case', () => {
  const run = boot();
  run.game.tap(350, 180);
  run.game.tap(180, 290);
  expect(run.state.tokens).toBe(8);
  expect(run.state.strikes).toBe(0);
  expect(run.state.story).toBe(0);
});

test('compact Android touch can open a source and classify the first story', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Context Collapse');
  await page.getByRole('button', { name: 'Play Pocket Context Collapse', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Context Collapse');

  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game arena was not laid out');
  const touch = (x, y) => canvas.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
  await touch(180, 180);
  await touch(69, 332);
  await expect(page.locator('#score')).toHaveText('30');
});
