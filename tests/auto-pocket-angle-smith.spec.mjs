import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-angle-smith.js', import.meta.url), 'utf8');

function createGame() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register: (m, create) => { metadata = m; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls: buttons => { api.buttons = buttons; },
    addScore: amount => { state.score += amount; },
    beep() {},
    finish: (won, message) => { api.result = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game };
}

function aim(run, degrees) {
  run.game.down(180, 216);
  run.game.move(180 + Math.cos(degrees * Math.PI / 180) * 100, 216 - Math.sin(degrees * Math.PI / 180) * 100);
  run.game.up();
}

test('registers lock and fine-nudge controls', () => {
  const run = createGame();
  expect(run.metadata.slice(0, 3)).toEqual(['Pocket Angle Smith', 'puzzle', '📐']);
  expect(run.api.buttons.map(button => button[1])).toEqual(['left', 'lock', 'right']);
});

test('dragging the guide through all five angles completes the steel star', () => {
  const run = createGame();
  for (const target of [28, -42, 72, 135, -120]) {
    aim(run, target);
    run.game.action('lock');
  }
  expect(run.state.cut).toBe(5);
  expect(run.api.result.won).toBe(true);
  expect(run.state.score).toBe(100);
});

test('left and right controls nudge by five degrees', () => {
  const run = createGame();
  run.game.action('left');
  expect(run.state.angle).toBe(355);
  run.game.action('right');
  expect(run.state.angle).toBe(0);
});

test('three imprecise locks end the shift but one miss can be recovered', () => {
  const run = createGame();
  run.game.action('lock');
  expect(run.state.ended).toBe(false);
  aim(run, 28);
  run.game.action('lock');
  for (let i = 0; i < 3; i++) run.game.action('lock');
  expect(run.state.ended).toBe(true);
  expect(run.api.result.won).toBe(false);
});

test('draw renders the current and finished cut states', () => {
  const run = createGame();
  run.game.draw();
  for (const target of [28, -42, 72, 135, -120]) {
    aim(run, target);
    run.game.action('lock');
    run.game.draw();
  }
  expect(run.api.result.won).toBe(true);
});

test('Android touch drag aligns the radial arm and taps LOCK', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Angle Smith');
  await page.getByRole('button', { name: 'Play Pocket Angle Smith', exact: true }).tap();
  const canvas = page.locator('#arena');
  const before = await canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data));
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  const px = x => box.x + box.width * x / 360;
  const py = y => box.y + box.height * y / 450;
  await page.mouse.move(px(180), py(216));
  await page.mouse.down();
  await page.mouse.move(px(268), py(169));
  await page.mouse.up();
  await canvas.tap({ position: { x: box.width * 180 / 360, y: box.height * 386 / 450 } });
  await expect.poll(() => canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(0, 0, 360, 450).data))).not.toEqual(before);
});
