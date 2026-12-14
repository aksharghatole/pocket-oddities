import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-morse-courier.js', import.meta.url), 'utf8');
const words = ['SOS', 'CAT', 'MAP', 'SUN', 'BEEPS'];
const morse = {
  A: '.-', B: '-...', C: '-.-.', E: '.', I: '..', M: '--', N: '-.',
  O: '---', P: '.--.', R: '.-.', S: '...', T: '-', U: '..-', Y: '-.--'
};

function create() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false }, result = { outcome: null };
  const api = {
    state,
    colors: { mint: '#79efc4' },
    art: { base() {}, R() {}, O() {}, L() {}, T() {}, panel() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, game, state, api, result };
}

function send(run, code) {
  for (const signal of code) run.game.action(signal === '.' ? 'dot' : 'dash');
  run.game.action('send');
}

test('registers a touch-first radio puzzle with dot, dash, erase, and send controls', () => {
  const r = create();
  expect(r.metadata[0]).toBe('Pocket Morse Courier');
  expect(r.metadata[1]).toBe('puzzle');
  expect(r.api.buttons.map(button => button[1])).toEqual(['dot', 'dash', 'erase', 'send']);
  expect(r.state.t).toBe(75);
  expect(() => r.game.draw()).not.toThrow();
});

test('delivers every character in the five harbor messages', () => {
  const r = create();
  for (const word of words) for (const letter of word) send(r, morse[letter]);
  expect(r.state.delivered).toBe(17);
  expect(r.state.dispatch).toBe(5);
  expect(r.state.score).toBeGreaterThanOrEqual(170);
  expect(r.result.outcome?.won).toBe(true);
});

test('erases a signal, retries a wrong letter, and counts one static strike', () => {
  const r = create();
  r.game.action('dash');
  r.game.action('erase');
  expect(r.state.code).toBe('');
  send(r, '-');
  expect(r.state.strikes).toBe(1);
  expect(r.state.delivered).toBe(0);
  for (const signal of morse.S) r.game.action(signal === '.' ? 'dot' : 'dash');
  r.game.action('send');
  expect(r.state.delivered).toBe(1);
  expect(r.state.strikes).toBe(1);
});

test('four garbled letters and the closing watch both end the shift as losses', () => {
  const r = create();
  for (let i = 0; i < 4; i++) send(r, '-');
  expect(r.result.outcome?.won).toBe(false);
  const late = create();
  late.game.timeout();
  expect(late.result.outcome?.won).toBe(false);
  late.game.action('dot');
  expect(late.state.code).toBe('');
});

test('compact Android touch keys SOS and delivers the first call', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Morse Courier');
  await page.getByRole('button', { name: 'Play Pocket Morse Courier', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'SEND LETTER' })).toBeVisible();
  const canvas = page.locator('#arena');
  const before = await canvas.screenshot();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '· DOT' }).tap();
  await page.getByRole('button', { name: 'SEND LETTER' }).tap();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '— DASH' }).tap();
  await page.getByRole('button', { name: 'SEND LETTER' }).tap();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '· DOT' }).tap();
  await page.getByRole('button', { name: 'SEND LETTER' }).tap();
  const after = await canvas.screenshot();
  expect(after.equals(before)).toBe(false);
  await expect(page.locator('#score')).toHaveText('30');
});
