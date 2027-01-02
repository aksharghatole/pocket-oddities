import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-centrifuge-balancer.js', import.meta.url), 'utf8');
const slotPoints = [[180,132],[247,174],[247,246],[180,288],[113,246],[113,174]];
const vialPoints = [35,93,151,209,267,325].map(x => [x,370]);

function boot() {
  let metadata;
  let factory;
  let controls = [];
  let outcome = null;
  const state = { score: 0, elapsed: 0, ended: false };
  const api = {
    state,
    colors: {},
    art: Object.fromEntries(['base','R','O','L','T','panel'].map(key => [key, () => {}])),
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) {
      if (state.ended) return;
      state.ended = true;
      outcome = { won, message };
    }
  };
  vm.runInNewContext(source, {
    window: { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } }
  }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { metadata, game, state, controls, outcome: () => outcome };
}

function place(game, vial, slot) {
  game.tap(...vialPoints[vial]);
  game.tap(...slotPoints[slot]);
}

function solveRound(game, round) {
  const pairs = round === 0
    ? [[0,0],[3,3],[1,1],[5,4],[2,2],[4,5]]
    : [[0,0],[3,3],[1,1],[4,4],[2,2],[5,5]];
  for (const [vial, slot] of pairs) place(game, vial, slot);
  game.action('check');
}

test('registers the centrifuge balancing puzzle and touch-first controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Centrifuge Balancer', 'puzzle']);
  expect(g.controls.map(control => control[1])).toEqual(['check', 'clear', 'restart']);
  expect(g.state.slots).toHaveLength(6);
  expect(g.state.vials.map(vial => vial.mass)).toEqual([2,4,3,2,3,4]);
});

test('balances all three rotor batches for exactly 60 points', () => {
  const g = boot();
  for (let round = 0; round < 3; round++) solveRound(g.game, round);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('requires all six positions before checking a rotor', () => {
  const g = boot();
  g.game.action('check');
  expect(g.state.errors).toBe(0);
  expect(g.state.round).toBe(0);
  expect(g.outcome()).toBeNull();
});

test('detects an unbalanced opposite pair and permits correction', () => {
  const g = boot();
  const wrong = [[0,0],[1,1],[2,2],[3,4],[4,5],[5,3]];
  for (const [vial, slot] of wrong) place(g.game, vial, slot);
  g.game.action('check');
  expect(g.state.errors).toBe(1);
  expect(g.state.round).toBe(0);
  g.game.action('clear');
  solveRound(g.game, 0);
  expect(g.state.round).toBe(1);
  expect(g.state.score).toBe(20);
});

test('three unbalanced rotor checks end the shift', () => {
  const g = boot();
  const wrong = [[0,0],[1,1],[2,2],[3,4],[4,5],[5,3]];
  for (const [vial, slot] of wrong) place(g.game, vial, slot);
  for (let i = 0; i < 3; i++) g.game.action('check');
  expect(g.state.errors).toBe(3);
  expect(g.outcome()?.won).toBe(false);
  g.game.tap(35, 370);
  expect(g.state.selected).toBeNull();
});

test('moving a placed vial lifts it and clear empties the rotor', () => {
  const g = boot();
  place(g.game, 0, 0);
  g.game.tap(...slotPoints[0]);
  expect(g.state.slots[0]).toBeNull();
  expect(g.state.selected).toBe(0);
  g.game.tap(...slotPoints[3]);
  expect(g.state.slots[3]).toBe(0);
  g.game.action('clear');
  expect(g.state.slots.every(id => id === null)).toBe(true);
  expect(g.state.selected).toBeNull();
});

test('restart restores the first batch, score, errors and timer', () => {
  const g = boot();
  solveRound(g.game, 0);
  g.game.update(15);
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(120);
  expect(g.state.slots.every(id => id === null)).toBe(true);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the shift and blocks later placement', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  g.game.tap(35, 370);
  expect(g.state.selected).toBeNull();
});

test('320px Android touchscreen completes all three rotor batches', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Centrifuge Balancer');
  await page.getByRole('button', { name: 'Play Pocket Centrifuge Balancer', exact: true }).tap();

  const canvas = page.locator('#arena');
  async function tapGame(x, y) {
    const box = await canvas.boundingBox();
    await canvas.tap({ position: { x: x * box.width / 360, y: y * box.height / 450 } });
  }
  async function placeVial(vial, slot) {
    await tapGame(vialPoints[vial][0], vialPoints[vial][1]);
    await tapGame(slotPoints[slot][0], slotPoints[slot][1]);
  }
  for (let round = 0; round < 3; round++) {
    const pairs = round === 0
      ? [[0,0],[3,3],[1,1],[5,4],[2,2],[4,5]]
      : [[0,0],[3,3],[1,1],[4,4],[2,2],[5,5]];
    for (const [vial, slot] of pairs) await placeVial(vial, slot);
    await page.getByRole('button', { name: 'CHECK ROTOR', exact: true }).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
