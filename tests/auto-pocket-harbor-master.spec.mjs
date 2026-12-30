import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-harbor-master.js', import.meta.url), 'utf8');
const berths = ['north', 'east', 'south'];
function boot() {
  let factory, metadata, buttons = [], outcome = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    colors: { yellow: '#ff0', mint: '#0f0', white: '#fff', muted: '#888', pink: '#f0f' },
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}])),
    controls(rows) { buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}
function assign(g, berth) {
  g.game.action('berth-' + berth);
  g.game.action('moor');
}

test('registers Harbor Master with five thumb-sized berth and mooring controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Harbor Master', 'strategy']);
  expect(g.buttons.map(row => row[1])).toEqual(['berth-north', 'berth-east', 'berth-south', 'moor', 'restart']);
  expect(g.state.t).toBe(120);
  expect(() => g.game.draw()).not.toThrow();
});

test('three compatible vessels earn exactly 60 points and finish the shift', () => {
  const g = boot();
  for (const berth of berths) assign(g, berth);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects a berth with insufficient depth or incompatible cargo facilities', () => {
  const g = boot();
  assign(g, 'east'); // passenger ferry cannot use a hazardous-cargo-only terminal
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.feedback).toContain('CARGO FACILITY MISMATCH');
});

test('three unsafe assignments end the harbour shift', () => {
  const g = boot();
  assign(g, 'east');
  assign(g, 'north'); // tanker draft exceeds north-pier depth and cargo is incompatible
  assign(g, 'east'); // research vessel cannot use hazardous terminal
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('unknown berth actions are ignored and restart restores the first vessel', () => {
  const g = boot();
  g.game.action('berth-west');
  expect(g.state.selected).toBe('north');
  assign(g, 'north');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.selected).toBe('north');
  expect(g.state.ended).toBe(false);
});

test('canvas taps select berths, moor vessels, and timeout ends the shift', () => {
  const g = boot();
  g.game.tap(180, 280);
  expect(g.state.selected).toBe('east');
  g.game.tap(180, 380);
  expect(g.state.misses).toBe(1);
  g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('draws ship details, berth chart and selected-pier marker', () => {
  const calls = [];
  let factory;
  vm.runInNewContext(source, { window: { PocketOddities: { register: (meta, fn) => { factory = fn; } } } }, { timeout: 1000 });
  const api = {
    state: { score: 0, ended: false, round: 0, selected: 'north', misses: 0, t: 120, feedback: '', note: 'Choose a berth' },
    colors: { yellow: '#ff0', mint: '#0f0', white: '#fff', muted: '#888', pink: '#f0f' },
    art: { base() {}, R(...args) { calls.push(['R', ...args]); }, O(...args) { calls.push(['O', ...args]); }, L(...args) { calls.push(['L', ...args]); }, T(...args) { calls.push(['T', ...args]); } },
    controls() {}, addScore() {}, beep() {}, finish() {}
  };
  const game = factory(api);
  game.init();
  game.draw();
  expect(calls.some(call => call[0] === 'T' && call[1] === 'POCKET HARBOR MASTER')).toBe(true);
  expect(calls.filter(call => call[0] === 'R').length).toBeGreaterThan(5);
});

test('320px Android touchscreen safely berths all three vessels using real button taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Harbor Master');
  await page.getByRole('button', { name: 'Play Pocket Harbor Master', exact: true }).tap();
  for (const berth of ['NORTH PIER', 'EAST TERMINAL', 'SOUTH QUAY']) {
    await page.getByRole('button', { name: berth, exact: true }).tap();
    await page.getByRole('button', { name: 'MOOR VESSEL', exact: true }).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
