import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-mendels-greenhouse.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, buttons = [], outcome = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(key => [key, () => {}])),
    controls(rows) { buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { if (state.ended) return; state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window: { PocketOddities: { register(meta, fn) { metadata = meta; factory = fn; } } } }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, metadata, get buttons() { return buttons; }, outcome: () => outcome };
}
function cross(g, seedAction, pollenAction) {
  g.game.action(seedAction);
  g.game.action(pollenAction);
  g.game.action('grow');
}

test('registers Mendel greenhouse with six large touch controls', () => {
  const g = boot();
  expect(g.metadata.slice(0, 2)).toEqual(["Pocket Mendel's Greenhouse", 'puzzle']);
  expect(g.buttons.map(row => row[1])).toEqual([
    'seed-dominant', 'seed-recessive', 'pollen-dominant', 'pollen-recessive', 'grow', 'restart'
  ]);
  expect(g.state.t).toBe(110);
  expect(() => g.game.draw()).not.toThrow();
});

test('crosses all three target genotypes for exactly 60 points', () => {
  const g = boot();
  cross(g, 'seed-recessive', 'pollen-recessive'); // Tt × Tt -> tt
  expect(g.state.round).toBe(1);
  cross(g, 'seed-dominant', 'pollen-recessive'); // Pp × pp -> Pp
  expect(g.state.round).toBe(2);
  cross(g, 'seed-dominant', 'pollen-recessive'); // Ss × Ss -> Ss
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('rejects an incorrect genotype without advancing the breeding card', () => {
  const g = boot();
  cross(g, 'seed-dominant', 'pollen-dominant'); // TT is not the short-stem target
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.feedback).toContain('NOT THE TARGET TRAIT');
});

test('accepts both homozygous and heterozygous forms of dominant traits', () => {
  const g = boot();
  cross(g, 'seed-recessive', 'pollen-recessive'); // tt
  cross(g, 'seed-dominant', 'pollen-dominant'); // PP is still purple
  cross(g, 'seed-dominant', 'pollen-dominant'); // SS is still smooth
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});

test('three incorrect crosses end the greenhouse session', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) cross(g, 'seed-dominant', 'pollen-dominant');
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});

test('ignores unknown allele actions and updates labels for each breeding card', () => {
  const g = boot();
  g.game.action('seed-unknown');
  g.game.action('pollen-unknown');
  expect(g.state.seedAllele).toBe('');
  expect(g.state.pollenAllele).toBe('');
  cross(g, 'seed-recessive', 'pollen-recessive');
  expect(g.buttons.slice(0, 4).map(row => row[0])).toEqual(['SEED: P', 'SEED: p', 'POLLEN: P', 'POLLEN: p']);
  cross(g, 'seed-dominant', 'pollen-recessive');
  expect(g.buttons.slice(0, 4).map(row => row[0])).toEqual(['SEED: S', 'SEED: s', 'POLLEN: S', 'POLLEN: s']);
});

test('canvas taps select each parent allele and grow the selected cross', () => {
  const g = boot();
  g.game.tap(90, 300);
  g.game.tap(260, 300);
  expect(g.state.seedAllele).toBe('t');
  expect(g.state.pollenAllele).toBe('t');
  g.game.tap(180, 370);
  expect(g.state.round).toBe(1);
  expect(g.state.score).toBe(20);
});

test('restart resets score, misses, selected alleles and timer; timeout ends play', () => {
  const g = boot();
  cross(g, 'seed-recessive', 'pollen-recessive');
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.seedAllele).toBe('');
  expect(g.state.pollenAllele).toBe('');
  expect(g.state.t).toBe(110);
  g.game.update(111);
  expect(g.outcome()?.won).toBe(false);
  const h = boot();
  h.game.timeout();
  expect(h.outcome()?.won).toBe(false);
});

test('320px Android touchscreen grows all three target traits with real taps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill("Mendel's Greenhouse");
  await page.getByRole('button', { name: "Play Pocket Mendel's Greenhouse", exact: true }).tap();
  await page.getByRole('button', { name: 'SEED: t', exact: true }).tap();
  await page.getByRole('button', { name: 'POLLEN: t', exact: true }).tap();
  await page.getByRole('button', { name: 'GROW SEED', exact: true }).tap();
  await page.getByRole('button', { name: 'SEED: T', exact: true }).tap();
  await page.getByRole('button', { name: 'POLLEN: t', exact: true }).tap();
  await page.getByRole('button', { name: 'GROW SEED', exact: true }).tap();
  await page.getByRole('button', { name: 'SEED: T', exact: true }).tap();
  await page.getByRole('button', { name: 'POLLEN: T', exact: true }).tap();
  await page.getByRole('button', { name: 'GROW SEED', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
