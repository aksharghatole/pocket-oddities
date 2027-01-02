import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-quilling-studio.js', import.meta.url), 'utf8');
const patterns = [
  [['coil','coral'],['teardrop','gold'],['marquise','teal']],
  [['marquise','coral'],['coil','teal'],['teardrop','gold']],
  [['teardrop','teal'],['marquise','gold'],['coil','coral']]
];

function boot() {
  let metadata, factory, outcome;
  const state = { score: 0, ended: false };
  const buttons = [];
  const art = Object.fromEntries(['base','R','O','L','T'].map(key => [key, () => {}]));
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } }
  }, { timeout: 1000 });
  const game = factory({
    state, art,
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (!state.ended) { state.ended = true; outcome = { won, message }; } }
  });
  game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}

function place(g, shape, colour) {
  g.game.action('shape-' + shape);
  g.game.action('colour-' + colour);
  g.game.action('place');
}
function solve(g) {
  for (const pattern of patterns) for (const [shape, colour] of pattern) place(g, shape, colour);
}

test('registers one quilling puzzle with nine accessible touch controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Quilling Studio', 'puzzle']);
  expect(g.buttons.map(row => row[1])).toEqual([
    'shape-coil','shape-teardrop','shape-marquise',
    'colour-coral','colour-gold','colour-teal','place','undo','restart'
  ]);
  expect(() => g.game.draw()).not.toThrow();
});

test('completes all three paper-quilled motifs for exactly 60 points', () => {
  const g = boot();
  solve(g);
  expect(g.state.round).toBe(2);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects a mismatched shape or colour without advancing the pattern', () => {
  const g = boot();
  place(g, 'coil', 'gold');
  expect(g.state.placed).toHaveLength(0);
  expect(g.state.misses).toBe(1);
  expect(g.state.score).toBe(0);
});

test('three mismatched pieces end the session', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) place(g, 'marquise', 'teal');
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('undo removes the latest correct piece and restart clears progress', () => {
  const g = boot();
  place(g, 'coil', 'coral');
  g.game.action('undo');
  expect(g.state.placed).toHaveLength(0);
  place(g, 'coil', 'coral');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.placed).toHaveLength(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.t).toBe(120);
});

test('timer expires and actions after completion are ignored', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  place(g, 'coil', 'coral');
  expect(g.state.placed).toHaveLength(0);
});

test('compact Android touchscreen completes all three motifs with taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Quilling Studio');
  await page.getByRole('button', { name: 'Play Pocket Quilling Studio', exact: true }).tap();
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();
  const names = { coil: 'COIL', teardrop: 'TEARDROP', marquise: 'MARQUISE', coral: 'CORAL', gold: 'GOLD', teal: 'TEAL' };
  for (const pattern of patterns) {
    for (const [shape, colour] of pattern) {
      await tap(names[shape]);
      await tap(names[colour]);
      await tap('PLACE PIECE');
    }
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  expect(errors).toEqual([]);
});
