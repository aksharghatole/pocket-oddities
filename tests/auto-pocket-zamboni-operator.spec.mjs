import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-zamboni-operator.js', import.meta.url), 'utf8');
const left = 63, top = 126, cell = 78;
const routes = [
  [0, 1, 2, 5, 4, 3, 6, 7, 8],
  [2, 1, 0, 3, 4, 5, 8, 7, 6],
  [6, 3, 0, 1, 4, 7, 8, 5, 2]
];
const point = index => ({ x: left + (index % 3) * cell + cell / 2, y: top + Math.floor(index / 3) * cell + cell / 2 });

function setup() {
  let metadata, factory, result = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    colors: { yellow: '#ffe18d', mint: '#79efc4', white: '#f7f7ff', pink: '#ff7884', muted: '#9faecc' },
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(name => [name, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) {
      if (state.ended) return;
      state.ended = true;
      result = { won, message };
    }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, api, metadata, result: () => result };
}

function complete(g) {
  for (const route of routes) for (const index of route.slice(1)) g.game.tap(point(index).x, point(index).y);
}

test('registers a three-rink tile-coverage puzzle with undo, clear and restart controls', () => {
  const g = setup();
  g.game.draw();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Zamboni Operator', 'puzzle']);
  expect(g.api.buttons.map(button => button[1])).toEqual(['undo', 'clear', 'restart']);
});

test('covers every tile on all three rinks and finishes with 60 points', () => {
  const g = setup();
  complete(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.rink).toBe(3);
  expect(g.state.score).toBe(60);
});

test('rejects non-neighbor moves and previously resurfaced tiles', () => {
  const g = setup();
  g.game.tap(point(8).x, point(8).y);
  expect(g.state.mistakes).toBe(1);
  g.game.tap(point(1).x, point(1).y);
  g.game.tap(point(0).x, point(0).y);
  expect(g.state.mistakes).toBe(2);
  expect(g.state.route).toEqual([0, 1]);
});

test('three route mistakes end the shift', () => {
  const g = setup();
  for (let i = 0; i < 3; i++) g.game.tap(point(8).x, point(8).y);
  expect(g.result()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});

test('undo and clear preserve a connected route, and restart restores the first rink', () => {
  const g = setup();
  g.game.tap(point(1).x, point(1).y);
  g.game.action('undo');
  expect(g.state.route).toEqual([0]);
  g.game.tap(point(1).x, point(1).y);
  g.game.action('clear');
  expect(g.state.route).toEqual([0]);
  complete(g);
  g.game.action('restart');
  expect(g.state.rink).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.route).toEqual([0]);
  expect(g.state.remaining).toBe(100);
  expect(g.state.ended).toBe(false);
});

test('timer and explicit timeout end an unfinished rink', () => {
  const timed = setup();
  timed.game.update(101);
  expect(timed.result()?.won).toBe(false);
  const expired = setup();
  expired.game.timeout();
  expect(expired.result()?.won).toBe(false);
});

test('compact Android touchscreen completes all three rinks with real canvas taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Zamboni Operator');
  await page.getByRole('button', { name: 'Play Pocket Zamboni Operator', exact: true }).tap();
  const arena = page.locator('#arena');
  const box = await arena.boundingBox();
  for (const route of routes) {
    for (const index of route.slice(1)) {
      const p = point(index);
      await arena.tap({ position: { x: p.x * box.width / 360, y: p.y * box.height / 450 } });
    }
  }
  await expect(page.locator('#score')).toHaveText('60');
});
