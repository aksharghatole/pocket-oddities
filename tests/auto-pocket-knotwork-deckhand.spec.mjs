import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-knotwork-deckhand.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, outcome = null;
  const state = { score: 0, elapsed: 0 };
  const buttons = [];
  const api = {
    state, colors: { white: '#fff' },
    art: Object.fromEntries(['base', 'R', 'L', 'T'].map(k => [k, () => {}])),
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } }
  }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, buttons, metadata, outcome: () => outcome };
}
function tie(run, steps) {
  for (const step of steps) run.game.action(step);
}

test('registers the deckhand game with touch-sized rope actions', () => {
  const run = create();
  expect(run.metadata.slice(0, 2)).toEqual(['Pocket Knotwork Deckhand', 'puzzle']);
  expect(run.buttons.map(row => row[1])).toEqual([
    'make-loop', 'feed-loop', 'wrap-return', 'cross-post', 'restart'
  ]);
  expect(run.state.remaining).toBe(105);
  expect(() => run.game.draw()).not.toThrow();
});

test('ties a bowline, clove hitch and sheet bend for exactly 60 points', () => {
  const run = create();
  tie(run, ['make-loop', 'feed-loop', 'wrap-return']);
  expect(run.state.round).toBe(1);
  expect(run.state.score).toBe(20);
  tie(run, ['wrap-post', 'cross-line', 'tuck-wrap']);
  expect(run.state.round).toBe(2);
  expect(run.state.score).toBe(40);
  tie(run, ['form-bight', 'pass-bight', 'tuck-under']);
  expect(run.state.round).toBe(3);
  expect(run.state.score).toBe(60);
  expect(run.outcome()?.won).toBe(true);
});

test('wrong rope moves reset the current knot and three errors end the shift', () => {
  const run = create();
  run.game.action('cross-post');
  expect(run.state.step).toBe(0);
  expect(run.state.errors).toBe(1);
  run.game.action('make-loop');
  run.game.action('cross-post');
  run.game.action('feed-loop');
  run.game.action('cross-post');
  expect(run.state.errors).toBe(3);
  expect(run.outcome()?.won).toBe(false);
});

test('a correct partial sequence is retained until a wrong move resets it', () => {
  const run = create();
  run.game.action('make-loop');
  run.game.action('feed-loop');
  expect(run.state.step).toBe(2);
  run.game.action('cross-post');
  expect(run.state.step).toBe(0);
  expect(run.state.errors).toBe(1);
  expect(run.state.score).toBe(0);
});

test('restart restores the first knot, score, errors and timer', () => {
  const run = create();
  tie(run, ['make-loop', 'feed-loop', 'wrap-return']);
  run.game.action('cross-post');
  run.game.action('restart');
  expect(run.state.round).toBe(0);
  expect(run.state.step).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.errors).toBe(0);
  expect(run.state.remaining).toBe(105);
  expect(run.state.ended).toBe(false);
});

test('timeout ends the shift and ended games ignore rope moves', () => {
  const run = create();
  run.game.update(106);
  expect(run.outcome()?.won).toBe(false);
  run.game.action('make-loop');
  expect(run.state.step).toBe(0);
  run.game.action('restart');
  expect(run.state.ended).toBe(false);
  run.game.timeout();
  expect(run.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all three knots using real taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Knotwork Deckhand');
  await page.getByRole('button', { name: 'Play Pocket Knotwork Deckhand', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Knotwork Deckhand');
  const tap = async label => page.getByRole('button', { name: label, exact: true }).tap();
  await tap('MAKE A SMALL LOOP');
  await tap('FEED END THROUGH LOOP');
  await tap('WRAP AND RETURN');
  await expect(page.locator('#score')).toHaveText('20');
  await tap('WRAP AROUND POST');
  await tap('CROSS OVER THE LINE');
  await tap('TUCK UNDER SECOND WRAP');
  await expect(page.locator('#score')).toHaveText('40');
  await tap('FORM A BIGHT');
  await tap('PASS END THROUGH BIGHT');
  await tap('TUCK UNDER BOTH LEGS');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
