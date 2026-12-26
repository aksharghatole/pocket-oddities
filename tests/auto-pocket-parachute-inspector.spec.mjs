import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-parachute-inspector.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, buttons = [];
  const window = { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const outcome = { value: null };
  const api = {
    state,
    colors: { yellow: '#ffff00', mint: '#00ff00', white: '#ffffff', muted: '#888888' },
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(name => [name, () => {}])),
    controls(value) { buttons = value ?? []; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; outcome.value = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, game, buttons, outcome };
}

const orders = [
  ['fold', 'lines', 'harness', 'seal'],
  ['harness', 'fold', 'lines', 'seal'],
  ['lines', 'harness', 'fold', 'seal']
];

test('registers one parachute inspection game with four large action controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Parachute Inspector', 'puzzle']);
  expect(g.buttons.map(button => button[1])).toEqual(['fold', 'lines', 'harness', 'seal', 'restart']);
});

test('packs all three drops in their safe order for a perfect 60 points', () => {
  const g = boot();
  for (const order of orders) for (const action of order) g.game.action(action);
  expect(g.outcome.value?.won).toBe(true);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
});

test('an out-of-order action costs a mistake without advancing the packing step', () => {
  const g = boot();
  g.game.action('lines');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.step).toBe(0);
  expect(g.state.score).toBe(0);
});

test('three unsafe actions ground the drop', () => {
  const g = boot();
  g.game.action('seal');
  g.game.action('harness');
  g.game.action('lines');
  expect(g.state.mistakes).toBe(3);
  expect(g.outcome.value?.won).toBe(false);
});

test('restart restores the first packing sequence and timeout fails safely', () => {
  const g = boot();
  g.game.action('fold');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.step).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.packed).toEqual([]);
  g.game.update(106);
  expect(g.outcome.value?.won).toBe(false);
});

test('compact Android touchscreen completes all three drops with large controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Play Pocket Parachute Inspector', exact: true }).first().tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(5);
  for (const order of orders) {
    for (const action of order) {
      const label = { fold: 'FOLD CANOPY', lines: 'STOW LINES', harness: 'SEAT HARNESS', seal: 'SEAL CONTAINER' }[action];
      await controls.filter({ hasText: label }).tap();
    }
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-title')).toHaveText('Pocket Parachute Inspector');
});
