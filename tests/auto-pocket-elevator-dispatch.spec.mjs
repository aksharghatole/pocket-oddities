import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-elevator-dispatch.js',import.meta.url),'utf8');
const expected=[1,0,2,1,1,0,1,2,2,1,2,0];
function boot(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={
    state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,state,api,game,outcome:()=>outcome};
}
test('registers three capacity-limited lifts and accessible dispatch controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Elevator Dispatcher','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['lift-0','lift-1','lift-2','restart']);
  expect(g.state.cars.map(x=>x.floor)).toEqual([0,4,8]);
});
test('dispatches all twelve calls using the nearest eligible lift for 60 points',()=>{
  const g=boot();
  for(const lift of expected)g.game.action('lift-'+lift);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.call).toBe(12);
  expect(g.state.score).toBe(60);
});
test('rejects a lift that cannot carry the passenger group',()=>{
  const g=boot();g.game.action('lift-0');
  expect(g.state.call).toBe(0);expect(g.state.faults).toBe(1);expect(g.state.score).toBe(0);
});
test('rejects a farther eligible lift without moving it',()=>{
  const g=boot();g.game.action('lift-2');
  expect(g.state.call).toBe(0);expect(g.state.faults).toBe(1);
  expect(g.state.cars[2].floor).toBe(8);
});
test('three bad assignments end the shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('lift-0');
  expect(g.outcome()?.won).toBe(false);expect(g.state.faults).toBe(3);
});
test('restart restores all lifts, calls, score, faults and time',()=>{
  const g=boot();g.game.action('lift-1');g.game.action('restart');
  expect(g.state.call).toBe(0);expect(g.state.score).toBe(0);expect(g.state.faults).toBe(0);
  expect(g.state.cars.map(x=>x.floor)).toEqual([0,4,8]);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished dispatch shift',()=>{
  const g=boot();g.game.timeout();expect(g.outcome()?.won).toBe(false);
});
test('compact Android touchscreen completes all calls with actual button taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Elevator Dispatcher');
  await page.getByRole('button',{name:'Play Pocket Elevator Dispatcher',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Elevator Dispatcher');
  const labels=['LIFT A · 2 RIDERS','LIFT B · 3 RIDERS','LIFT C · 4 RIDERS'];
  for(const lift of expected)await page.getByRole('button',{name:labels[lift],exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
