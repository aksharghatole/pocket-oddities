import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-last-rank.js', import.meta.url), 'utf8');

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

const center = (c, r) => [42 + c * 92 + 44, 104 + r * 92 + 44];

test('registers a fresh three by three best-of-three strategy game', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Last Rank');
  expect(run.metadata[1]).toBe('strategy');
  expect(run.state.pieces).toHaveLength(6);
  expect(run.state.turn).toBe('light');
  expect(run.api.buttons).toEqual([]);
  expect(() => run.game.draw()).not.toThrow();
});

test('large board taps select, move, and trigger one Ink Keeper reply', () => {
  const run = boot();
  run.game.tap(...center(1, 2));
  expect(run.state.selected).toBe('l1');
  run.game.tap(...center(1, 1));
  expect(run.state.turn).toBe('ink');
  run.game.update(0.4);
  expect(run.state.turn).toBe('light');
  expect(run.state.pieces.filter(piece => piece.side === 'ink').some(piece => piece.r === 1)).toBe(true);
});

test('straight promotion wins a duel and two duel wins finish the match', () => {
  const run = boot();
  const promote = () => {
    run.state.pieces = [
      { id: 'l0', side: 'light', c: 1, r: 1 },
      { id: 'i0', side: 'ink', c: 0, r: 0 }
    ];
    run.state.turn = 'light';
    run.game.tap(...center(1, 1));
    run.game.tap(...center(1, 0));
  };
  promote();
  expect(run.state.playerWins).toBe(1);
  expect(run.state.duel).toBe(2);
  promote();
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(100);
});

test('compact Android touch play selects and advances an ivory pawn', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Last Rank');
  await page.getByRole('button', { name: 'Play Pocket Last Rank', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * center(1, 2)[0] / 360, y: box.height * center(1, 2)[1] / 450 } });
  await canvas.tap({ position: { x: box.width * center(1, 1)[0] / 360, y: box.height * center(1, 1)[1] / 450 } });
  await expect(page.locator('#game-title')).toHaveText('Pocket Last Rank');
  await expect(page.locator('#score')).toHaveText('0');
});
