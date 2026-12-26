import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-life-lab.js', import.meta.url), 'utf8');

function create() {
  let meta, factory;
  const window = { PocketOddities: { register: (m, f) => { meta = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, api, meta };
}

function plantShownSeed(game, state) {
  for (const [r, c] of state.orientation) {
    game.tap(36 + (state.start.col + c + .5) * 36, 150 + (state.start.row + r + .5) * 36);
  }
}

test('Life Lab registers a touch-first cellular automaton puzzle', () => {
  const g = create();
  expect(g.meta).toEqual([
    'Pocket Life Lab', 'puzzle', '🧫',
    'Plant a tiny glider and guide its living pattern to three beacon plates.',
    expect.any(String)
  ]);
  expect(g.api.buttons.map(b => b[1])).toEqual(['grow', 'clear']);
});

test('the guided glider seed reaches all three oriented beacon plates', () => {
  const g = create();
  for (let plate = 0; plate < 3; plate++) {
    plantShownSeed(g.game, g.state);
    expect(g.state.board.flat().filter(Boolean)).toHaveLength(5);
    for (let tide = 0; tide < 4; tide++) g.game.action('grow');
    if (plate < 2) expect(g.state.round).toBe(plate + 1);
  }
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(30);
});

test('an incomplete seed cannot grow and clear resets a partial launch', () => {
  const g = create();
  g.game.tap(36 + 4.5 * 36, 150 + 3.5 * 36);
  g.game.action('grow');
  expect(g.state.grows).toBe(0);
  expect(g.state.board.flat().filter(Boolean)).toHaveLength(1);
  g.game.action('clear');
  expect(g.state.board.flat().filter(Boolean)).toHaveLength(0);
  expect(g.state.grows).toBe(0);
});

test('a failed landing costs one miss and reopens the same plate', () => {
  const g = create();
  for (const [r, c] of [[0, 0], [0, 7], [7, 0], [7, 7], [3, 3]]) {
    g.game.tap(36 + (c + .5) * 36, 150 + (r + .5) * 36);
  }
  for (let i = 0; i < 4; i++) g.game.action('grow');
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
  expect(g.state.grows).toBe(0);
  expect(g.state.board.flat().filter(Boolean)).toHaveLength(0);
});

test('three bad cultures close the lab even after a plate was scored', () => {
  const g = create();
  plantShownSeed(g.game, g.state);
  for (let i = 0; i < 4; i++) g.game.action('grow');
  expect(g.state.score).toBe(10);
  for (let miss = 0; miss < 3; miss++) {
    for (const [r, c] of [[0, 0], [0, 7], [7, 0], [7, 7], [3, 3]]) {
      g.game.tap(36 + (c + .5) * 36, 150 + (r + .5) * 36);
    }
    for (let i = 0; i < 4; i++) g.game.action('grow');
  }
  expect(g.state.misses).toBe(3);
  expect(g.api.result.won).toBe(false);
  expect(g.state.won).toBe(false);
});

test('a compact Android touchscreen can plant and grow a real glider', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Life Lab');
  await page.getByRole('button', { name: 'Play Pocket Life Lab', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Life Lab');
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  for (const [r, c] of [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]]) {
    const col = 3 + c, row = 3 + r;
    await canvas.tap({ position: { x: box.width * (36 + (col + .5) * 36) / 360, y: box.height * (150 + (row + .5) * 36) / 450 } });
  }
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'GROW', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('10');
});
