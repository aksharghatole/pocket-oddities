import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-wrap-workshop.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false }, result = { outcome: null };
  const api = {
    state,
    colors: { mint: '#79efc4', white: '#fff', yellow: '#ffe18d' },
    art: { base() {}, R() {}, O() {}, L() {}, T() {}, panel() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api); game.init();
  return { metadata, game, state, api, result };
}
const jobs = [
  { from: 0, to: 2, paper: 1, target: 3, budget: 6 },
  { from: 1, to: 3, paper: 4, target: 2, budget: 6 },
  { from: 3, to: 0, paper: 2, target: 5, budget: 7 },
  { from: 2, to: 1, paper: 5, target: 1, budget: 7 },
  { from: 0, to: 2, paper: 0, target: 4, budget: 8 }
];
function wrap(run, job) {
  let right = (job.to - job.from + 4) % 4;
  const left = (job.from - job.to + 4) % 4;
  if (left < right) { for (let i = 0; i < left; i++) run.game.action('turn-left'); }
  else { for (let i = 0; i < right; i++) run.game.action('turn-right'); }
  for (let i = job.paper; i < job.target; i++) run.game.action('add-paper');
  for (let i = job.paper; i > job.target; i--) run.game.action('trim-paper');
  run.game.action('seal');
}

test('registers a touch-first wrapping workshop with accessible controls', () => {
  const r = create();
  expect(r.metadata[0]).toBe('Pocket Wrap Workshop');
  expect(r.metadata[1]).toBe('puzzle');
  expect(r.api.buttons.map(button => button[1])).toEqual(['turn-left', 'turn-right', 'trim-paper', 'add-paper', 'seal']);
  expect(r.state.parcel).toBe(0);
  expect(() => r.game.draw()).not.toThrow();
});

test('turns each parcel, sets its overlap, and seals five clean wraps', () => {
  const r = create();
  for (const job of jobs) wrap(r, job);
  expect(r.state.score).toBeGreaterThanOrEqual(100);
  expect(r.result.outcome?.won).toBe(true);
  expect(r.state.parcel).toBe(5);
});

test('canvas tap zones turn the parcel, feed paper, and seal it', () => {
  const r = create();
  r.game.tap(315, 330); r.game.tap(315, 330);
  r.game.tap(315, 390); r.game.tap(315, 390);
  r.game.tap(180, 420);
  expect(r.state.parcel).toBe(1);
  expect(r.state.score).toBe(24);
});

test('a bad seal restores fresh paper and three wrinkles close the workshop', () => {
  const r = create();
  for (let i = 0; i < 3; i++) r.game.action('seal');
  expect(r.state.wrinkles).toBe(3);
  expect(r.result.outcome?.won).toBe(false);
  expect(r.state.face).toBe(0);
  expect(r.state.overlap).toBe(1);
});

test('compact Android touch turns a box and feeds paper before sealing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Wrap Workshop');
  await page.getByRole('button', { name: 'Play Pocket Wrap Workshop', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'TAPE SEAM' })).toBeVisible();
  const canvas = page.locator('#arena');
  const before = await canvas.screenshot();
  const box = await canvas.boundingBox();
  const touch = (x, y) => page.touchscreen.tap(box.x + box.width * x / 360, box.y + box.height * y / 450);
  await touch(315, 330);
  await touch(315, 330);
  await touch(315, 390);
  await touch(315, 390);
  await page.getByRole('button', { name: 'TAPE SEAM' }).tap();
  const after = await canvas.screenshot();
  expect(after.equals(before)).toBe(false);
  await expect(page.locator('#score')).toHaveText('24');
});
