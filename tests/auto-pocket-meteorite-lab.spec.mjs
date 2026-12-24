import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-meteorite-lab.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, buttons;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 }, result = { outcome: null };
  const api = {
    state, colors: { yellow:'#f4d28b', mint:'#75d7bd', white:'#f4f6f8', muted:'#9fc5da' },
    art: { base(){}, R(){}, O(){}, T(){}, L(){}, panel(){}, meter(){} },
    controls(v) { buttons = v; }, beep(){}, addScore(n=1) { state.score += n; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api); game.init();
  return { game, state, result, metadata, buttons };
}
function testSample(run, type) {
  for (const t of ['WEIGH', 'MAGNET', 'SURFACE']) run.game.action(t);
  run.game.action(type);
  run.game.action('submit');
}

test('registers the meteorite lab and touch controls', () => {
  const r = create();
  expect(r.metadata[0]).toBe('Pocket Meteorite Lab');
  expect(r.buttons.map(x => x[0])).toEqual(['WEIGH','MAGNET','SURFACE','IRON','STONY','STONY-IRON','SUBMIT','RESTART']);
});
test('three samples can be classified for a perfect score', () => {
  const r = create();
  for (const type of ['IRON','STONY','STONY-IRON']) testSample(r, type);
  expect(r.result.outcome?.won).toBe(true);
  expect(r.state.score).toBe(60);
});
test('classification is blocked until all lab tests are complete', () => {
  const r = create();
  r.game.action('IRON'); r.game.action('submit');
  expect(r.state.round).toBe(0);
  expect(r.state.errors).toBe(0);
});
test('duplicate tests do not consume extra readings', () => {
  const r = create();
  r.game.action('WEIGH'); r.game.action('WEIGH');
  expect(r.state.tested).toEqual(['WEIGH']);
});
test('three wrong classifications end the shift', () => {
  const r = create();
  for (let i=0;i<3;i++) { for(const t of ['WEIGH','MAGNET','SURFACE'])r.game.action(t);r.game.action('STONY');r.game.action('submit'); }
  expect(r.result.outcome?.won).toBe(false);
});
test('restart clears readings, errors, time and score', () => {
  const r=create();testSample(r,'IRON');
  r.game.action('restart');
  expect(r.state.round).toBe(0);expect(r.state.score).toBe(0);expect(r.state.tested).toEqual([]);
  expect(r.state.errors).toBe(0);expect(r.state.remaining).toBe(100);
});
test('timeout ends the lab shift', () => {
  const r=create();for(let i=0;i<100;i++)r.game.update(1);
  expect(r.result.outcome?.won).toBe(false);
});
test('drawing works before and after the final sample', () => {
  const r=create();expect(()=>r.game.draw()).not.toThrow();
  for(const type of ['IRON','STONY','STONY-IRON'])testSample(r,type);
  expect(()=>r.game.draw()).not.toThrow();
});
test('compact Android touchscreen can complete all three samples', async ({ page }) => {
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Meteorite Lab');
  await page.getByRole('button',{name:'Play Pocket Meteorite Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Meteorite Lab');
  for(const type of ['IRON','STONY','STONY-IRON']) {
    for(const name of ['WEIGH','MAGNET','SURFACE']) await page.getByRole('button',{name,exact:true}).tap();
    await page.getByRole('button',{name:type,exact:true}).tap();
    await page.getByRole('button',{name:'SUBMIT',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
