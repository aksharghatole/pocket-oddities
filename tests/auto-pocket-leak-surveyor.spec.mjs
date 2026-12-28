import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-leak-surveyor.js', import.meta.url), 'utf8');
const jobs = [
  { upstream: [46, 38, 31, 27], downstream: [45, 38, 24, 26], answer: 2 },
  { upstream: [52, 44, 36, 30], downstream: [52, 42, 36, 21], answer: 3 },
  { upstream: [40, 35, 29, 24], downstream: [40, 28, 28, 23], answer: 1 }
];

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T', 'panel'].map(k => [k, () => {}])),
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, game, state, api };
}

function choose(game, row) {
  game.tap(180, 145 + row * 59 + 25);
  game.action('isolate');
}

test('registers four touch-sized meter zones and initializes the repair shift', () => {
  const r = boot();
  expect(r.metadata[0]).toBe('Pocket Leak Surveyor');
  expect(r.metadata[1]).toBe('puzzle');
  expect(r.api.buttons[0][1]).toBe('isolate');
  expect(r.state.stage).toBe(0);
  expect(r.state.t).toBe(110);
  expect(() => r.game.draw()).not.toThrow();
});

test('identifies the largest paired-meter loss on all three mains', () => {
  const r = boot();
  for (const job of jobs) {
    const losses = job.upstream.map((v, i) => v - job.downstream[i]);
    expect(losses[job.answer]).toBe(Math.max(...losses));
    choose(r.game, job.answer);
  }
  expect(r.state.stage).toBe(3);
  expect(r.state.score).toBe(60);
  expect(r.api.result?.won).toBe(true);
});

test('rejects normal meter variation and ends after three wrong isolations', () => {
  const r = boot();
  choose(r.game, 0);
  choose(r.game, 1);
  choose(r.game, 3);
  expect(r.state.misses).toBe(3);
  expect(r.state.stage).toBe(0);
  expect(r.api.result?.won).toBe(false);
});

test('requires a selected zone and ignores taps outside the meter rows', () => {
  const r = boot();
  r.game.action('isolate');
  expect(r.state.misses).toBe(0);
  r.game.tap(180, 90);
  expect(r.state.selected).toBe(null);
  r.game.tap(180, 170);
  expect(r.state.selected).toBe(0);
});

test('Android compact touchscreen playthrough isolates all three mains', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Leak Surveyor');
  await page.getByRole('button', { name: 'Play Pocket Leak Surveyor', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const answer of [2, 3, 1]) {
    await canvas.tap({ position: { x: box.width * 0.5, y: box.height * (170 + answer * 59) / 450 } });
    await page.getByRole('button', { name: 'ISOLATE', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
