import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-drumline-captain.js', import.meta.url), 'utf8');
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
function playBar(g, beats) {
  for (const part of beats) {
    g.game.action('choose-' + part);
    g.game.action('add');
  }
  g.game.action('play');
}

test('registers Drumline Captain with seven controls and draws', () => {
  const g = boot();
  expect(g.metadata[0]).toBe('Pocket Drumline Captain');
  expect(g.controls.map(row => row[1])).toEqual([
    'choose-kick', 'choose-snare', 'choose-hat', 'add', 'undo', 'play', 'restart'
  ]);
  expect(() => g.game.draw()).not.toThrow();
});

test('plays all three parade bars for exactly 60 points', () => {
  const g = boot();
  playBar(g, ['kick', 'snare', 'kick', 'snare']);
  playBar(g, ['kick', 'hat', 'snare', 'hat']);
  playBar(g, ['snare', 'kick', 'kick', 'snare']);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects incomplete and incorrect bars without advancing', () => {
  const g = boot();
  g.game.action('play');
  expect(g.state.misses).toBe(0);
  playBar(g, ['kick', 'kick', 'kick', 'kick']);
  expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(1);
  expect(g.state.beats).toEqual([]);
});

test('undo removes the last placed beat and extra beats are bounded', () => {
  const g = boot();
  g.game.action('add');
  g.game.action('choose-hat');
  g.game.action('add');
  g.game.action('undo');
  expect(g.state.beats).toEqual(['kick']);
  g.game.action('add');
  g.game.action('add');
  g.game.action('add');
  expect(g.state.beats).toHaveLength(4);
});

test('three missed bars end the parade; restart clears the score and state', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) playBar(g, ['hat', 'hat', 'hat', 'hat']);
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('restart');
  expect(g.state.score).toBe(0);
  expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.beats).toEqual([]);
  expect(g.state.t).toBe(120);
  expect(g.state.ended).toBe(false);
});

test('timeout ends the parade', () => {
  const g = boot();
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen plays all three bars with real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Drumline Captain');
  await page.getByRole('button', { name: 'Play Pocket Drumline Captain', exact: true }).tap();
  await page.evaluate(() => { HTMLCanvasElement.prototype.setPointerCapture = function () {}; });
  const canvas = page.locator('#arena');
  const touch = (x, y) => canvas.evaluate((el, point) => {
    const rect = el.getBoundingClientRect();
    const options = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
      clientX: rect.left + point.x * rect.width / 360, clientY: rect.top + point.y * rect.height / 450 };
    el.dispatchEvent(new PointerEvent('pointerdown', { ...options, buttons: 1 }));
    el.dispatchEvent(new PointerEvent('pointerup', { ...options, buttons: 0 }));
  }, { x, y });
  const bars = [[0,1,0,1],[0,2,1,2],[1,0,0,1]];
  for (const bar of bars) {
    for (const part of bar) {
      await touch(part === 0 ? 60 : part === 1 ? 180 : 300, 295);
      await touch(180, 340);
    }
    await touch(260, 385);
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
