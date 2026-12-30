import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-loom-weaver.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, controls = [], outcome = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}])),
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, metadata, get controls() { return controls; }, outcome: () => outcome };
}
function weave(g, colours) {
  for (const colour of colours) {
    g.game.action('choose-' + colour);
    g.game.action('shuttle');
  }
  g.game.action('weave');
}

test('registers Loom Weaver with seven touch-sized controls and draws', () => {
  const g = boot();
  expect(g.metadata[0]).toBe('Pocket Loom Weaver');
  expect(g.controls.map(row => row[1])).toEqual([
    'choose-indigo', 'choose-amber', 'choose-coral', 'shuttle', 'undo', 'weave', 'restart'
  ]);
  expect(() => g.game.draw()).not.toThrow();
});

test('weaves all three patterns for exactly 60 points', () => {
  const g = boot();
  weave(g, ['indigo', 'amber', 'indigo', 'amber']);
  weave(g, ['coral', 'indigo', 'amber', 'coral']);
  weave(g, ['amber', 'amber', 'indigo', 'indigo']);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects incomplete and incorrect cloth without advancing', () => {
  const g = boot();
  g.game.action('weave');
  expect(g.state.misses).toBe(0);
  weave(g, ['indigo', 'indigo', 'indigo', 'indigo']);
  expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(1);
  expect(g.state.passes).toEqual([]);
});

test('undo removes the most recent shuttle pass', () => {
  const g = boot();
  g.game.action('shuttle');
  g.game.action('choose-coral');
  g.game.action('shuttle');
  g.game.action('undo');
  expect(g.state.passes).toEqual(['indigo']);
});

test('three tangled cloths end the session; restart resets all state', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) weave(g, ['coral', 'coral', 'coral', 'coral']);
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('restart');
  expect(g.state.score).toBe(0);
  expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.passes).toEqual([]);
  expect(g.state.t).toBe(120);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the weaving day', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen weaves all three cloths with canvas taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Loom Weaver');
  await page.getByRole('button', { name: 'Play Pocket Loom Weaver', exact: true }).tap();
  const canvas = page.locator('canvas');
  const colours = { indigo: 60, amber: 180, coral: 300 };
  const patterns = [
    ['indigo', 'amber', 'indigo', 'amber'],
    ['coral', 'indigo', 'amber', 'coral'],
    ['amber', 'amber', 'indigo', 'indigo']
  ];
  for (const pattern of patterns) {
    for (const colour of pattern) {
      await canvas.tap({ position: { x: colours[colour], y: 270 } });
      await canvas.tap({ position: { x: 180, y: 320 } });
    }
    await canvas.tap({ position: { x: 260, y: 370 } });
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
