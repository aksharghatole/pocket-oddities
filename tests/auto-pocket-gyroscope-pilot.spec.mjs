import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-gyroscope-pilot.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, buttons;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 }, result = { outcome: null };
  const api = {
    state,
    colors: { yellow:'#ffe18d', mint:'#69e2bd', white:'#f3f5ff', muted:'#8da7bd' },
    art: { base(){}, R(){}, O(){}, T(){}, L(){}, panel(){}, meter(){} },
    controls(v){ buttons=v; }, beep(){}, addScore(n=1){ state.score+=n; },
    finish(won,message){ state.ended=true; result.outcome={won,message}; }
  };
  const game = factory(api); game.init();
  return { game,state,result,metadata,buttons };
}
function solvePass(run, target) {
  const s=run.state, delta=(target-s.heading+8)%8;
  const right=delta<=4, count=Math.min(delta,8-delta);
  for(let i=0;i<count;i++)run.game.action(right?'right':'left');
  if(s.spin!==0)run.game.action('damp');
  run.game.action('lock');
}
function complete(run) {
  for(const target of [2,5,1,4,7])solvePass(run,target);
}

test('registers the orbital stabilization game and four touch controls',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Gyroscope Pilot');
  expect(run.metadata[1]).toBe('strategy');
  expect(run.buttons.map(button=>button[0])).toEqual(['PULSE LEFT','DAMP','PULSE RIGHT','LOCK']);
});
test('five passes can be completed within fuel and stabilizer budgets',()=>{
  const run=create();complete(run);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBe(50);
  expect(run.state.fuel).toBe(1);
  expect(run.state.stabilizers).toBe(0);
});
test('a lock is rejected while the satellite is spinning',()=>{
  const run=create();run.game.action('right');run.game.action('lock');
  expect(run.state.errors).toBe(1);
  expect(run.state.pass).toBe(0);
  expect(run.state.spin).toBe(1);
});
test('a lock is rejected when the antenna points away from the target',()=>{
  const run=create();run.game.action('lock');
  expect(run.state.errors).toBe(1);
  expect(run.state.pass).toBe(0);
});
test('three unsafe locks abort the mission',()=>{
  const run=create();run.game.action('lock');run.game.action('lock');run.game.action('lock');
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.ended).toBe(true);
});
test('timeout ends the mission',()=>{
  const run=create();run.game.update(121);
  expect(run.result.outcome?.won).toBe(false);
});
test('restart restores all resources and clears the score',()=>{
  const run=create();solvePass(run,2);
  expect(run.state.score).toBe(10);
  run.game.init();
  expect(run.state.heading).toBe(0);
  expect(run.state.fuel).toBe(16);
  expect(run.state.stabilizers).toBe(5);
  expect(run.state.errors).toBe(0);
  expect(run.state.remaining).toBe(120);
  expect(run.state.score).toBe(0);
});
test('drawing remains valid before and after the final orbital lock',()=>{
  const run=create();expect(()=>run.game.draw()).not.toThrow();
  complete(run);expect(()=>run.game.draw()).not.toThrow();
});
test('compact Android players can complete the orbital mission with touch controls',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gyroscope Pilot');
  await page.getByRole('button',{name:'Play Pocket Gyroscope Pilot',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Gyroscope Pilot');
  const right=page.getByRole('button',{name:'PULSE RIGHT',exact:true});
  const left=page.getByRole('button',{name:'PULSE LEFT',exact:true});
  const damp=page.getByRole('button',{name:'DAMP',exact:true});
  const lock=page.getByRole('button',{name:'LOCK',exact:true});
  for(const target of [2,5,1,4,7]){
    // Follow the deterministic route from the initial heading using the visible controls.
    const targets=[2,5,1,4,7];
    const pass=targets.indexOf(target);
    const starts=[0,2,5,1,4], delta=(target-starts[pass]+8)%8;
    const useRight=delta<=4, count=Math.min(delta,8-delta);
    for(let i=0;i<count;i++)await (useRight?right:left).tap();
    if(count)await damp.tap();
    await lock.tap();
  }
  await expect(page.locator('#score')).toHaveText('50');
});
