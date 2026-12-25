import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-map-projectionist.js', import.meta.url), 'utf8');
const rounds = [
  { lat: -12.05, lon: -77.04, projection: 'EQUIRECTANGULAR' },
  { lat: 69.65, lon: 18.96, projection: 'MERCATOR' },
  { lat: -1.29, lon: 36.82, projection: 'MERCATOR' }
];
function project({lat, lon, projection}) {
  const safeLat = Math.max(-80, Math.min(80, lat));
  const north = projection === 'MERCATOR'
    ? Math.log(Math.tan(Math.PI / 4 + safeLat * Math.PI / 360))
    : safeLat * Math.PI / 180;
  const normalizedY = projection === 'MERCATOR'
    ? (1 - north / Math.PI) / 2
    : (90 - safeLat) / 180;
  return { x: 38 + (lon + 180) / 360 * 284, y: 150 + normalizedY * 180 };
}
function setup() {
  let metadata, factory, result = null;
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: Object.fromEntries(['base','R','L','T','O','S'].map(name => [name, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; result = { won, message }; }
  };
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } }
  }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, api, state, metadata, result: () => result };
}
function solve(g) {
  for (const round of rounds) {
    const p = project(round);
    g.game.tap(p.x, p.y);
  }
}

test('registers a unique puzzle game and restart control', () => {
  const g = setup();
  expect(g.metadata.slice(0, 2)).toEqual(['Pocket Map Projectionist', 'puzzle']);
  expect(g.api.buttons.map(row => row[1])).toEqual(['restart']);
});
test('plots all three cities for a perfect 60-point atlas', () => {
  const g = setup();
  solve(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.round).toBe(3);
});
test('rejects taps outside the map without consuming a miss', () => {
  const g = setup();
  g.game.tap(10, 10);
  expect(g.state.misses).toBe(0);
  expect(g.state.round).toBe(0);
});
test('wrong plots consume a miss but preserve the current city', () => {
  const g = setup();
  g.game.tap(50, 160);
  expect(g.state.misses).toBe(1);
  expect(g.state.round).toBe(0);
});
test('three misplaced cities end the survey', () => {
  const g = setup();
  for (let i = 0; i < 3; i++) g.game.tap(50, 160);
  expect(g.result()?.won).toBe(false);
  expect(g.state.misses).toBe(3);
});
test('restart resets score, round, misses and timer', () => {
  const g = setup();
  const p = project(rounds[0]);
  g.game.tap(p.x, p.y);
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);
  expect(g.state.t).toBe(105);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an incomplete survey', () => {
  const g = setup();
  g.game.timeout();
  expect(g.result()?.won).toBe(false);
});
test('renders the projection grid and current coordinate brief', () => {
  const g = setup();
  expect(() => g.game.draw()).not.toThrow();
});
test('compact Android browser can plot all cities with canvas taps', async ({page}) => {
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Map Projectionist');
  await page.getByRole('button',{name:'Play Pocket Map Projectionist',exact:true}).click();
  const canvas=page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  const rect=await canvas.boundingBox();
  for(const round of rounds){
    const p=project(round);
    await page.mouse.click(rect.x+p.x/360*rect.width,rect.y+p.y/450*rect.height);
  }
  await expect(page.getByText(/projection-perfect/i)).toBeVisible();
});
