import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-skatepark-coach.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata, outcome = null;
  const state = { score: 0, ended: false };
  const buttons = [];
  const art = Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}]));
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } }
  }, { timeout: 1000 });
  const game = factory({
    state, art,
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(amount = 1) { state.score += amount; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  });
  game.init();
  return { game, state, metadata, buttons, outcome: () => outcome };
}

function land(g, trick) {
  const s = g.state;
  for (let i = s.speed; i < trick.speed; i++) g.game.action('speed-up');
  for (let i = s.speed; i > trick.speed; i--) g.game.action('speed-down');
  for (let i = s.pop; i < trick.pop; i++) g.game.action('pop-up');
  for (let i = s.pop; i > trick.pop; i--) g.game.action('pop-down');
  for (let i = s.stance; i < trick.stance; i++) g.game.action('stance-right');
  for (let i = s.stance; i > trick.stance; i--) g.game.action('stance-left');
  g.game.action('attempt');
}

const tricks = [
  { speed: 4, pop: 3, stance: 0 },
  { speed: 5, pop: 4, stance: -1 },
  { speed: 3, pop: 2, stance: 2 }
];

test('registers the skatepark game and all eight touch controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Skatepark Coach', 'reflex']);
  expect(g.buttons.map(row => row[1])).toEqual([
    'speed-down', 'speed-up', 'pop-down', 'pop-up',
    'stance-left', 'stance-right', 'attempt', 'restart'
  ]);
  expect(() => g.game.draw()).not.toThrow();
});

test('lands all three tricks for exactly 60 points', () => {
  const g = boot();
  for (const trick of tricks) land(g, trick);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('three incorrect trick setups end the session', () => {
  const g = boot();
  g.game.action('speed-down');
  g.game.action('attempt');
  g.game.action('attempt');
  g.game.action('attempt');
  expect(g.state.misses).toBe(3);
  expect(g.state.round).toBe(0);
  expect(g.outcome()?.won).toBe(false);
});

test('speed, pop and stance remain within their safe limits', () => {
  const g = boot();
  for (let i = 0; i < 20; i++) {
    g.game.action('speed-up'); g.game.action('pop-up'); g.game.action('stance-right');
  }
  expect(g.state.speed).toBe(7);
  expect(g.state.pop).toBe(6);
  expect(g.state.stance).toBe(2);
  for (let i = 0; i < 20; i++) {
    g.game.action('speed-down'); g.game.action('pop-down'); g.game.action('stance-left');
  }
  expect(g.state.speed).toBe(1);
  expect(g.state.pop).toBe(1);
  expect(g.state.stance).toBe(-2);
});

test('restart restores the first trick and timeout ends an unfinished session', () => {
  const g = boot();
  land(g, tricks[0]);
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.speed).toBe(4);
  expect(g.state.pop).toBe(3);
  expect(g.state.stance).toBe(0);
  expect(g.state.ended).toBe(false);
  g.game.timeout();
  expect(g.outcome()?.won).toBe(false);
});

test('timer ends the session and post-finish actions cannot change score', () => {
  const g = boot();
  g.game.update(101);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('attempt');
  expect(g.state.score).toBe(0);
});

test('320px Android touchscreen completes all three skate tricks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Skatepark Coach');
  await page.getByRole('button', { name: 'Play Pocket Skatepark Coach', exact: true }).tap();
  const tap = async name => page.getByRole('button', { name, exact: true }).tap();

  await tap('LAND THE TRICK');
  await expect(page.locator('#score')).toHaveText('20');

  await tap('SPEED +'); await tap('POP +'); await tap('STANCE LEFT');
  await tap('LAND THE TRICK');
  await expect(page.locator('#score')).toHaveText('40');

  await tap('SPEED −'); await tap('SPEED −');
  await tap('POP −'); await tap('POP −');
  await tap('STANCE RIGHT'); await tap('STANCE RIGHT'); await tap('STANCE RIGHT');
  await tap('LAND THE TRICK');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
