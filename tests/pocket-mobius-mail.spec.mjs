import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-mobius-mail.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, result;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const game = factory({
    state,
    art: { base() {}, R() {}, O() {}, T() {}, L() {} },
    controls() {}, beep() {},
    addScore(points) { state.score += points; },
    finish(won) { result = won; state.ended = true; }
  });
  game.init();
  return { metadata, state, game, result: () => result };
}

test('Möbius Mail flips the parcel whenever either direction crosses the seam', () => {
  const run = boot();
  run.state.position = 7;
  run.state.face = 0;
  run.game.action('forward');
  expect(run.state.position).toBe(0);
  expect(run.state.face).toBe(1);
  run.game.action('back');
  expect(run.state.position).toBe(7);
  expect(run.state.face).toBe(0);
});

test('four exact routes deliver every parcel', () => {
  const run = boot();
  const routes = [
    ['forward', 'forward', 'forward'],
    ['forward', 'forward', 'forward'],
    ['forward', 'forward', 'forward', 'forward', 'forward', 'forward'],
    ['forward', 'forward', 'forward', 'forward', 'forward', 'forward', 'forward']
  ];
  for (const route of routes) {
    for (const step of route) run.game.action(step);
    run.game.action('deliver');
  }
  expect(run.result()).toBe(true);
  expect(run.state.score).toBe(100);
});

test('a wrong-face delivery is rejected and resets the route', () => {
  const run = boot();
  run.game.action('deliver');
  expect(run.state.rejects).toBe(1);
  expect(run.state.position).toBe(1);
  expect(run.state.face).toBe(0);
  expect(run.state.moves).toBe(0);
});

test('compact Android touch can cross the seam and deliver a parcel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Möbius Mail');
  await page.getByRole('button', { name: 'Play Pocket Möbius Mail', exact: true }).tap();
  const forward = page.getByRole('button', { name: 'FORWARD ▶', exact: true });
  for (let step = 0; step < 3; step++) await forward.tap();
  await page.getByRole('button', { name: 'DELIVER', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('25');
  await expect(page.locator('#game-title')).toHaveText('Pocket Möbius Mail');
});
