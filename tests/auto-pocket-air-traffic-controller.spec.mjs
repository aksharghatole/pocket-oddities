import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-air-traffic-controller.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory,result=null;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','L','T','O'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,api,metadata,result:()=>result};
}
const solutions=[
  ['09','27','09','09'],
  ['09','27','09','09'],
  ['27','09','27','27','09']
];
function clearWave(g,runways){for(const runway of runways)g.game.action('runway-'+runway);}

test('registers a strategy game with two runway controls and restart',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Air Traffic Controller','strategy']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['runway-09','runway-27','restart']);
});
test('sequences every arrival across all three waves for 60 points',()=>{
  const g=setup();
  for(const wave of solutions)clearWave(g,wave);
  expect(g.result()?.won).toBe(true);
  expect(g.state.score).toBe(60);
});
test('rejects a runway closed to the current aircraft',()=>{
  const g=setup();
  g.game.action('runway-09');
  g.game.action('runway-09');
  expect(g.state.faults).toBe(1);
  expect(g.state.flight).toBe(1);
});
test('enforces one clear landing slot after a heavy aircraft',()=>{
  const g=setup();
  g.game.action('runway-09');
  g.game.action('runway-27');
  g.game.action('runway-27');
  g.game.action('runway-27');
  expect(g.state.faults).toBe(1);
  expect(g.state.flight).toBe(2);
});
test('three unsafe clearances end the shift',()=>{
  const g=setup();
  g.game.action('runway-09');
  g.game.action('runway-09');
  g.game.action('runway-09');
  g.game.action('runway-09');
  expect(g.result()?.won).toBe(false);
  expect(g.state.faults).toBe(3);
});
test('restart restores the first arrival and clears runway history',()=>{
  const g=setup();
  g.game.action('runway-09');
  g.game.action('runway-27');
  g.game.action('restart');
  expect(g.state.wave).toBe(0);
  expect(g.state.flight).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.faults).toBe(0);
  expect(g.state.history['09']).toHaveLength(0);
  expect(g.state.t).toBe(105);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished arrival sequence',()=>{
  const g=setup();g.game.timeout();
  expect(g.result()?.won).toBe(false);
});
test('canvas touch zones select runway 09 or runway 27',()=>{
  const g=setup();
  g.game.tap(90,350);
  expect(g.state.flight).toBe(1);
  g.game.tap(260,350);
  expect(g.state.flight).toBe(2);
});
test('compact Android browser can land all aircraft using thumb-sized controls',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Air Traffic Controller');
  await page.getByRole('button',{name:'Play Pocket Air Traffic Controller',exact:true}).tap();
  for(const wave of solutions){
    for(const runway of wave){
      await page.getByRole('button',{name:'RUNWAY '+runway,exact:true}).tap();
    }
  }
  await expect(page.locator('#score')).toHaveText('60');
});
