import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-ray-cabinet.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'S', 'T'].map(key => [key, () => {}])),
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const cell = (c, r) => [70 + c * 55 + 26, 104 + r * 55 + 26];
const portPoint = port => {
  if (port < 4) return [70 + port * 55 + 27.5, 79];
  if (port < 8) return [315, 104 + (port - 4) * 55 + 27.5];
  if (port < 12) return [70 + (11 - port) * 55 + 27.5, 349];
  return [45, 104 + (15 - port) * 55 + 27.5];
};

test('registers a touch-first hidden ray deduction game', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Ray Cabinet');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.state.probes).toBe(16);
  expect(run.api.buttons.map(button => button[1])).toEqual(['check', 'clear']);
  expect(() => run.game.draw()).not.toThrow();
});

test('a perimeter tap records one ray result and spends one probe', () => {
  const run = boot();
  run.game.tap(97.5, 79);
  expect(run.state.probes).toBe(15);
  expect(run.state.shots[0]).toBeTruthy();
  expect(['hit', 'reflect', 'exit']).toContain(run.state.shots[0].kind);
  run.game.tap(97.5, 79);
  expect(run.state.probes).toBe(15);
});

test('border deflections always report a real port, hit, or reflection', () => {
  const run = boot();
  [[0, 1], [2, 2], [3, 0]].forEach(([c, r]) => run.game.tap(...cell(c, r)));
  run.game.action('check');
  for (let port = 0; port < 16; port++) run.game.tap(...portPoint(port));
  expect(Object.values(run.state.shots)).toHaveLength(16);
  for (const shot of Object.values(run.state.shots)) {
    expect(shot.label).toMatch(/^(H|R|[1-9]|1[0-6])$/);
  }
  expect(run.state.probes).toBe(0);
});

test('three correct crystal maps clear all cabinets', () => {
  const run = boot();
  const solutions = [
    [[0, 1], [2, 2], [3, 0]],
    [[1, 0], [3, 1], [0, 3]],
    [[2, 0], [0, 2], [3, 3]]
  ];
  solutions.forEach(solution => {
    solution.forEach(([c, r]) => run.game.tap(...cell(c, r)));
    run.game.action('check');
  });
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.round).toBe(3);
  expect(run.state.score).toBe(168);
});

test('three incorrect maps end the inspection', () => {
  const run = boot();
  [[0, 0], [1, 0], [2, 0]].forEach(([c, r]) => run.game.tap(...cell(c, r)));
  run.game.action('check');
  run.game.action('check');
  run.game.action('check');
  expect(run.state.errors).toBe(3);
  expect(run.outcome()?.won).toBe(false);
});

test('compact Android touch fires a ray and marks a cabinet cell', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Ray Cabinet');
  await page.getByRole('button', { name: 'Play Pocket Ray Cabinet', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * 97.5 / 360, y: box.height * 79 / 450 } });
  await canvas.tap({ position: { x: box.width * cell(0, 1)[0] / 360, y: box.height * cell(0, 1)[1] / 450 } });
  await expect(page.locator('#game-title')).toHaveText('Pocket Ray Cabinet');
  await page.getByRole('button', { name: 'CLEAR MARKS', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('0');
});
