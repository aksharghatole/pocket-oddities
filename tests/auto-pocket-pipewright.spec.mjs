import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-pipewright.js', import.meta.url), 'utf8');
const boards = [
  { path: [[0, 1], [1, 1], [2, 1], [3, 1]], offsets: [1, 2, 1, 3] },
  { path: [[0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2]], offsets: [2, 1, 3, 2, 1, 3, 2] },
  { path: [[0, 1], [1, 1], [1, 2], [2, 2], [3, 2]], offsets: [1, 3, 2, 1, 3] }
];

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false }, result = { outcome: null };
  const art = Object.fromEntries(['base', 'R', 'O', 'S', 'L', 'T', 'panel'].map(k => [k, () => {}]));
  const api = {
    state, colors: {}, art, controls() {}, addScore(n = 1) { state.score += n; }, beep() {},
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api); game.init();
  return { metadata, game, state, result };
}

function rotateToTarget(game, state) {
  for (const pipe of state.pipes) {
    const turns = (pipe.target - pipe.turns + 4) % 4;
    for (let n = 0; n < turns; n++) game.tap(72 + pipe.cell[0] * 72, 145 + pipe.cell[1] * 60);
  }
}

test('registers and draws a three-run touch pipe puzzle', () => {
  const r = boot();
  expect(r.metadata[0]).toBe('Pocket Pipewright');
  expect(r.metadata[1]).toBe('puzzle');
  expect(r.state.pipes).toHaveLength(4);
  expect(() => r.game.draw()).not.toThrow();
});

test('clockwise pipe taps guide all three flows from well to cistern', () => {
  const r = boot();
  for (let stage = 0; stage < boards.length; stage++) {
    rotateToTarget(r.game, r.state);
    expect(r.state.trace).toBe(boards[stage].path.length);
    r.game.action('flow');
  }
  expect(r.state.stage).toBe(3);
  expect(r.state.score).toBe(60);
  expect(r.result.outcome?.won).toBe(true);
});

test('three bad flows end the repair shift', () => {
  const r = boot();
  r.game.action('flow'); r.game.action('flow'); r.game.action('flow');
  expect(r.state.leaks).toBe(3);
  expect(r.result.outcome?.won).toBe(false);
});

test('Android touch rotates a pipe and fills each cistern with three flows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pipewright');
  await page.getByRole('button', { name: 'Play Pocket Pipewright', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  const tapCell = async ([c, r]) => canvas.tap({ position: { x: box.width * (72 + c * 72) / 360, y: box.height * (145 + r * 60) / 450 } });
  for (let stage = 0; stage < boards.length; stage++) {
    const board = boards[stage];
    const pipes = board.path.map((cell, i) => {
      const before = i === 0 ? [cell[0] - 1, cell[1]] : board.path[i - 1];
      const after = i === board.path.length - 1 ? [cell[0] + 1, cell[1]] : board.path[i + 1];
      const dir = (a, b) => b[0] > a[0] ? 1 : b[0] < a[0] ? 3 : b[1] > a[1] ? 2 : 0;
      const pair = [dir(cell, before), dir(cell, after)];
      const straight = (pair[0] + 2) % 4 === pair[1];
      const base = straight ? [0, 2] : [0, 1];
      const target = [0, 1, 2, 3].find(t => {
        const a = base.map(d => (d + t) % 4).sort((x, y) => x - y);
        return a[0] === Math.min(...pair) && a[1] === Math.max(...pair);
      });
      return { cell, turns: (target + board.offsets[i]) % 4, target };
    });
    for (const pipe of pipes) {
      const count = (pipe.target - pipe.turns + 4) % 4;
      for (let i = 0; i < count; i++) await tapCell(pipe.cell);
    }
    await page.getByRole('button', { name: 'FLOW', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
