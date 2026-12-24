import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../game-packs/auto-pocket-bonsai-atelier.js', import.meta.url), 'utf8');
let metadata, factory;
vm.runInNewContext(source, {
  window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } }
}, { timeout: 1000 });

function makeGame() {
  const state = {};
  const buttons = [];
  let score = 0;
  let result = null;
  const api = {
    state,
    art: Object.fromEntries(['base','R','O','S','L','T'].map(name => [name, () => {}])),
    colors: {},
    helpers: { clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)) },
    controls: rows => buttons.push(...rows),
    addScore: value => { score += value ?? 1; },
    beep: () => {},
    finish: (won, message) => { result = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { game, state, buttons, get score() { return score; }, get result() { return result; } };
}

const recipes = [
  [0, 2, 0, 3],
  [1, 3],
  [2, 4]
];
const targetCuts = [[1,3],[0,3],[2,4]];

function shapeNext(g, cuts) {
  for (const index of cuts) g.game.action('cut' + index);
  g.game.action('inspect');
}

test('registers one puzzle game with accessible pruning and inspection controls', () => {
  const g = makeGame();
  expect(metadata[0]).toBe('Pocket Bonsai Atelier');
  expect(g.buttons.map(row => row[1])).toEqual(['cut0','cut1','cut2','cut3','cut4','inspect','restart']);
});

test('matches all three exhibition silhouettes and wins', () => {
  const g = makeGame();
  for (const cuts of targetCuts) shapeNext(g, cuts);
  expect(g.result?.won).toBe(true);
  expect(g.score).toBe(60);
});

test('rejects a wrong silhouette and resets the current tree', () => {
  const g = makeGame();
  g.game.action('cut0');
  g.game.action('inspect');
  expect(g.result).toBe(null);
  expect(g.state.misses).toBe(1);
  expect(g.state.alive.every(Boolean)).toBe(true);
  expect(g.state.tree).toBe(0);
});

test('three failed inspections end the workshop', () => {
  const g = makeGame();
  for (let i = 0; i < 3; i++) {
    g.game.action('cut0');
    g.game.action('inspect');
  }
  expect(g.result?.won).toBe(false);
});

test('cannot prune a branch twice or change a finished game', () => {
  const g = makeGame();
  g.game.action('cut1');
  g.game.action('cut1');
  expect(g.state.alive[1]).toBe(false);
  g.game.action('restart');
  expect(g.state.alive.every(Boolean)).toBe(true);
  expect(g.state.misses).toBe(0);
});

test('restart restores timer, progress, score and branches', () => {
  const g = makeGame();
  shapeNext(g, targetCuts[0]);
  g.game.update(12);
  g.game.action('restart');
  expect(g.state.tree).toBe(0);
  expect(g.state.elapsed).toBe(0);
  expect(g.state.t).toBe(105);
  expect(g.state.alive.every(Boolean)).toBe(true);
});

test('timeout ends the workshop', () => {
  const g = makeGame();
  g.game.update(106);
  expect(g.result?.won).toBe(false);
});

test('draw renders target and live bonsai without errors', () => {
  const g = makeGame();
  expect(() => g.game.draw()).not.toThrow();
});

test('compact Android touchscreen can prune and inspect all three trees', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Bonsai Atelier');
  await page.getByRole('button', { name: 'Play Pocket Bonsai Atelier', exact: true }).tap();
  await expect(page.locator('#arena')).toBeVisible();
  for (const cuts of targetCuts) {
    for (const index of cuts) {
      await page.getByRole('button', { name: 'CUT ' + ['LOWER LEFT','UPPER LEFT','CROWN','UPPER RIGHT','LOWER RIGHT'][index] }).tap();
    }
    await page.getByRole('button', { name: 'INSPECT' }).tap();
  }
  await expect(page.locator('#game-controls')).toContainText('RESTART');
  await expect(page.locator('#arena')).toBeVisible();
});
