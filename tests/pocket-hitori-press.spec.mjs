import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-hitori-press.js', import.meta.url), 'utf8');
const solutions = [[0,6,8,14], [3,5,11,13], [1,7,9,15]];

function boot() {
  let metadata, factory, result;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const game = factory({
    state,
    art: { base() {}, R() {}, O() {}, T() {}, L() {} }, controls() {}, beep() {},
    addScore(n) { state.score += n; }, finish(won) { result = won; state.ended = true; }
  });
  game.init();
  return { metadata, state, game, result: () => result };
}

function tap(game, index) {
  const row = Math.floor(index / 4), col = index % 4;
  game.tap(71 + col * 70, 137 + row * 70);
}

test('three valid Hitori proofs clear the press', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Hitori Press');
  for (const solution of solutions) {
    for (const index of solution) tap(run.game, index);
    run.game.action('check');
  }
  expect(run.result()).toBe(true);
  expect(run.state.score).toBe(60);
});

test('duplicates and edge-touching ink are rejected', () => {
  const run = boot();
  run.game.action('check');
  expect(run.state.rejects).toBe(1);
  tap(run.game, 0); tap(run.game, 1);
  run.game.action('check');
  expect(run.state.rejects).toBe(2);
  expect(run.state.note).toContain('share an edge');
});

test('clear restores every cell without spending a rejection', () => {
  const run = boot();
  tap(run.game, 0); tap(run.game, 6);
  run.game.action('clear');
  expect(Array.from(run.state.ink)).toEqual(Array(16).fill(false));
  expect(run.state.rejects).toBe(0);
});

test('compact Android touch inks and checks the first page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Hitori Press');
  await page.getByRole('button', { name: 'Play Pocket Hitori Press', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  for (const index of solutions[0]) {
    const row = Math.floor(index / 4), col = index % 4;
    await canvas.tap({ position: { x: box.width * (71 + col * 70) / 360, y: box.height * (137 + row * 70) / 450 } });
  }
  await page.getByRole('button', { name: 'CHECK PROOF', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-title')).toHaveText('Pocket Hitori Press');
});
