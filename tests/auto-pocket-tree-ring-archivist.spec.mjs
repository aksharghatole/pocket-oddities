import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-tree-ring-archivist.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, result, controls = [];
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'S', 'T'].map(k => [k, () => {}])),
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, game, controls: () => controls, result: () => result };
}

test('registers the tree-ring archive and accessible touch controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Tree-Ring Archivist', 'puzzle']);
  expect(g.controls().map(x => x[1])).toEqual(['down', 'up', 'submit', 'restart']);
  expect(g.state.t).toBe(105);
});

test('three correctly counted cores award 60 points', () => {
  const g = boot();
  g.game.action('up'); g.game.action('submit'); // 8
  g.game.action('up'); g.game.action('up'); g.game.action('submit'); // 11
  g.game.action('down'); g.game.action('down'); g.game.action('submit'); // 6
  expect(g.state.score).toBe(60);
  expect(g.result()?.won).toBe(true);
});

test('incorrect counts cost a fault without advancing the sample', () => {
  const g = boot();
  g.game.action('submit');
  expect(g.state.faults).toBe(1);
  expect(g.state.sample).toBe(0);
});

test('three miscounts end the archive shift', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) g.game.action('submit');
  expect(g.state.faults).toBe(3);
  expect(g.result()?.won).toBe(false);
});

test('restart resets sample, count, faults, score and timer', () => {
  const g = boot();
  g.game.action('up'); g.game.action('submit');
  g.game.action('restart');
  expect(g.state.sample).toBe(0);
  expect(g.state.count).toBe(7);
  expect(g.state.faults).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.t).toBe(105);
  expect(g.state.ended).toBe(false);
});

test('timeout ends an unfinished archive shift', () => {
  const g = boot();
  g.game.update(106);
  expect(g.result()?.won).toBe(false);
});

test('compact Android touchscreen completes all three core samples', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Tree-Ring Archivist');
  await page.getByRole('button', { name: 'Play Pocket Tree-Ring Archivist', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tree-Ring Archivist');
  const more = () => page.getByRole('button', { name: 'MORE RINGS', exact: true }).tap();
  const fewer = () => page.getByRole('button', { name: 'FEWER RINGS', exact: true }).tap();
  const submit = () => page.getByRole('button', { name: 'SUBMIT COUNT', exact: true }).tap();
  await more(); await submit();
  await more(); await more(); await submit();
  await fewer(); await fewer(); await submit();
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
