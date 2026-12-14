import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-rainroof.js', import.meta.url), 'utf8');
const routes = [
  [[42, 224], [180, 151], [318, 224]],
  [[42, 236], [120, 154], [240, 154], [318, 236]],
  [[42, 226], [105, 148], [180, 122], [255, 148], [318, 226]]
];

function boot() {
  let factory, metadata;
  const window = { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls() {}, addScore(n = 1) { state.score += n; },
    finish(won, message) { state.ended = true; api.result = { won, message }; }, beep() {}
  };
  const game = factory(api); game.init();
  return { game, state, api, metadata };
}
function stitch(game, points) {
  game.down(...points[0]);
  for (const point of points.slice(1)) game.move(...point);
  game.up();
}

test('Rainroof shelters the candle through all three storms', () => {
  const g = boot();
  expect(g.metadata[0]).toBe('Pocket Rainroof');
  for (const route of routes) {
    stitch(g.game, route);
    expect(g.state.phase).toBe('storm');
    g.game.update(1.1);
  }
  expect(g.api.result).toEqual({ won: true, message: 'Three roofs held. The candle stayed dry!' });
  expect(g.state.score).toBe(90);
});

test('point-by-point Android taps can stitch each roof', () => {
  const g = boot();
  for (const route of routes) {
    for (const point of route) {
      g.game.down(...point);
      g.game.tap(...point);
      g.game.up();
    }
    expect(g.state.phase).toBe('storm');
    g.game.update(1.1);
  }
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(90);
});

test('chimney contact is rejected and redraw clears the failed line', () => {
  const g = boot(); g.state.round = 1;
  stitch(g.game, [[42, 236], [120, 154], [175, 201], [240, 154], [318, 236]]);
  expect(g.state.phase).toBe('draft');
  expect(g.state.misses).toBe(1);
  expect(g.state.note).toContain('chimney');
  g.game.action('redraw');
  expect(g.state.path).toEqual([]);
});

test('missed pegs count toward the three-roof limit', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) stitch(g.game, [[42, 224], [318, 224]]);
  expect(g.api.result.won).toBe(false);
  expect(g.state.misses).toBe(3);
});

test('a fingertip route can be tapped point by point on compact Android', async ({ page }) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Rainroof');
  await page.getByRole('button', { name: 'Play Pocket Rainroof', exact: true }).tap();
  const arena = page.locator('#arena');
  await arena.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }));
  const box = await arena.boundingBox();
  for (const route of routes) {
    for (const [x, y] of route) await arena.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
    await expect(page.locator('#score')).toContainText(/\d+/);
    if (route !== routes.at(-1)) await page.waitForTimeout(1150);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
