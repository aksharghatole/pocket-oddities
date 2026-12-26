import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-rail-yard-shunter.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game,result:()=>result};
}
const run=(g,actions)=>actions.forEach(action=>g.game.action(action));
test('registers shunting controls and initializes the night-mail job',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Rail Yard Shunter','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['shunt','send','release','restart']);
  expect(g.state.job).toBe(0);expect(g.state.timer).toBe(110);
});
test('solves all three yard jobs for 60 points',()=>{
  const g=boot();
  run(g,['shunt','shunt','shunt','release','release','release']);
  expect(g.state.job).toBe(1);expect(g.state.score).toBe(20);
  run(g,['shunt','shunt','release','release','send']);
  expect(g.state.job).toBe(2);expect(g.state.score).toBe(40);
  run(g,['shunt','send','release','send']);
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects an out-of-order direct send without moving the wagon',()=>{
  const g=boot();g.game.action('send');
  expect(g.state.inIndex).toBe(0);expect(g.state.out).toEqual([]);expect(g.state.faults).toBe(1);
});
test('prevents overfilling the siding and ends after three bad moves',()=>{
  const g=boot();run(g,['shunt','shunt','shunt','shunt']);
  expect(g.state.siding).toEqual(['A','B','C']);expect(g.state.faults).toBe(1);
  run(g,['send','send']);expect(g.result().won).toBe(false);expect(g.state.faults).toBe(3);
});
test('restart restores the first job and clears the siding and faults',()=>{
  const g=boot();run(g,['send','send','send']);expect(g.state.ended).toBe(true);
  g.game.action('restart');
  expect(g.state.ended).toBe(false);expect(g.state.job).toBe(0);expect(g.state.inIndex).toBe(0);expect(g.state.siding).toEqual([]);
  expect(g.state.out).toEqual([]);expect(g.state.faults).toBe(0);expect(g.state.score).toBe(0);
});
test('timeout ends an unfinished shunting shift',()=>{
  const g=boot();g.game.update(111);expect(g.result().won).toBe(false);
});
test('compact Android touchscreen completes all three yard jobs with actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rail Yard Shunter');
  await page.getByRole('button',{name:'Play Pocket Rail Yard Shunter',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Rail Yard Shunter');
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const name of ['SHUNT NEXT','SHUNT NEXT','SHUNT NEXT','RELEASE SIDING','RELEASE SIDING','RELEASE SIDING'])await tap(name);
  for(const name of ['SHUNT NEXT','SHUNT NEXT','RELEASE SIDING','RELEASE SIDING','SEND NEXT'])await tap(name);
  for(const name of ['SHUNT NEXT','SEND NEXT','RELEASE SIDING','SEND NEXT'])await tap(name);
  await expect(page.locator('#score')).toHaveText('60');
});
