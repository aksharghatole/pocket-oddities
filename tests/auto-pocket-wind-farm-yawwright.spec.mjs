import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-wind-farm-yawwright.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, controls;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state,
    art: { base(){}, R(){}, O(){}, S(){}, L(){}, T(){} },
    colors: { yellow:'#ff0', mint:'#0f0', white:'#fff', muted:'#aaa' },
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep(){},
    finish(won, message) { state.ended = true; state.message = message; result.outcome = { won, message }; }
  };
  const game = factory(api); game.init();
  return { game, state, result, metadata, controls };
}
function solve(g, yawSteps, pitch) {
  for (let i=0;i<Math.abs(yawSteps);i++) g.action(yawSteps<0?'yaw-left':'yaw-right');
  g.action('pitch-'+pitch);g.action('test');
}

test('registers one wind-farm strategy with accessible controls', () => {
  const r=boot();
  expect(r.metadata[0]).toBe('Pocket Wind Farm Yawwright');
  expect(r.metadata[1]).toBe('strategy');
  expect(r.controls.map(c=>c[1])).toEqual(['yaw-left','yaw-right','pitch-low','pitch-balanced','pitch-high','test','restart']);
});
test('correct yaw and blade pitch complete all three arrays for 60 points', () => {
  const r=boot();
  solve(r.game,2,'low');
  solve(r.game,-3,'high');
  solve(r.game,1,'balanced');
  expect(r.state.score).toBe(60);
  expect(r.result.outcome?.won).toBe(true);
  expect(r.state.round).toBe(3);
});
test('wrong yaw or pitch costs a miss but leaves the current array repairable', () => {
  const r=boot();
  r.game.action('pitch-low');r.game.action('test');
  expect(r.state.misses).toBe(1);
  expect(r.state.round).toBe(0);
  solve(r.game,2,'low');
  expect(r.state.round).toBe(1);
  expect(r.state.score).toBe(20);
});
test('three inefficient tests end the shift and block later actions', () => {
  const r=boot();
  for(let i=0;i<3;i++)r.game.action('test');
  expect(r.state.misses).toBe(3);
  expect(r.result.outcome?.won).toBe(false);
  r.game.action('yaw-right');
  expect(r.state.yaw).toBe(0);
});
test('restart clears score, round, misses, yaw, pitch and timer', () => {
  const r=boot();
  solve(r.game,2,'low');
  r.game.action('yaw-right');r.game.action('restart');
  expect(r.state.score).toBe(0);
  expect(r.state.round).toBe(0);
  expect(r.state.misses).toBe(0);
  expect(r.state.yaw).toBe(0);
  expect(r.state.pitch).toBe('balanced');
  expect(r.state.t).toBe(105);
  expect(r.state.ended).toBe(false);
});
test('restart remains available after a failed shift', () => {
  const r=boot();
  for(let i=0;i<3;i++)r.game.action('test');
  expect(r.state.ended).toBe(true);
  r.game.action('restart');
  expect(r.state.ended).toBe(false);
  expect(r.state.misses).toBe(0);
  expect(r.state.round).toBe(0);
  expect(r.state.score).toBe(0);
  r.game.action('yaw-right');
  expect(r.state.yaw).toBe(45);
});
test('timer expiry ends an unfinished wind-farm shift', () => {
  const r=boot();r.game.update(106);
  expect(r.result.outcome?.won).toBe(false);
  expect(r.state.t).toBe(0);
});
test('yaw wraps around the compass and unknown actions are ignored', () => {
  const r=boot();
  r.game.action('yaw-left');
  expect(r.state.yaw).toBe(315);
  r.game.action('pitch-turbo');
  expect(r.state.pitch).toBe('balanced');
});
test('320px Android touchscreen can complete all three turbines with real taps', async ({ page }) => {
  await page.setViewportSize({ width:320,height:680 });
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Farm Yawwright');
  await page.getByRole('button',{name:'Play Pocket Wind Farm Yawwright',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Wind Farm Yawwright');
  await page.getByRole('button',{name:'ROTATE RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'ROTATE RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'LOW PITCH',exact:true}).tap();
  await page.getByRole('button',{name:'TEST TURBINE',exact:true}).tap();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'ROTATE LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'HIGH PITCH',exact:true}).tap();
  await page.getByRole('button',{name:'TEST TURBINE',exact:true}).tap();
  await page.getByRole('button',{name:'ROTATE RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'BALANCED PITCH',exact:true}).tap();
  await page.getByRole('button',{name:'TEST TURBINE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
