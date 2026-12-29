import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kintsugi-studio.js',import.meta.url),'utf8');
function boot(){
  let metadata,buttons=[],result=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  function factory(){}
  const game=windowFactory; 
  return {metadata,game,state,buttons,result:()=>result};
}
function createGame(){
  let metadata,buttons=[],result=null,factory;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {metadata,game,state,buttons,result:()=>result};
}
const targets=[[1,2,3],[3,1,2],[2,3,1]];
function solve(g,target){
  for(let i=0;i<3;i++){
    g.game.action('piece-'+i);
    for(let n=0;n<target[i];n++)g.game.action('rotate');
  }
  g.game.action('check');
}
test('registers the restoration game and six accessible controls',()=>{
  const g=createGame();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Kintsugi Studio','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['piece-0','piece-1','piece-2','rotate','check','restart']);
  expect(g.state.timer).toBe(120);
});
test('restores all three vessels for exactly 60 points',()=>{
  const g=createGame();
  for(const target of targets)solve(g,target);
  expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('failed repair checks do not advance and a corrected layout succeeds',()=>{
  const g=createGame();
  g.game.action('check');expect(g.state.round).toBe(0);expect(g.state.misses).toBe(1);
  solve(g,targets[0]);expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);
});
test('three failed checks end the restoration session',()=>{
  const g=createGame();for(let i=0;i<3;i++)g.game.action('check');
  expect(g.result()?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('quarter-turn rotation wraps after four turns',()=>{
  const g=createGame();g.game.action('rotate');
  for(let i=0;i<3;i++)g.game.action('rotate');
  expect(g.state.rotations[0]).toBe(0);
});
test('timeout and restart restore a fresh session',()=>{
  const g=createGame();g.game.update(120);expect(g.result()?.won).toBe(false);
  g.game.action('restart');expect(g.state.timer).toBe(120);expect(g.state.round).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.score).toBe(0);
});
test('completed restoration ignores further actions',()=>{
  const g=createGame();for(const target of targets)solve(g,target);
  g.game.action('rotate');expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('320px Android touchscreen restores all vessels with actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kintsugi Studio');
  await page.getByRole('button',{name:'Play Pocket Kintsugi Studio',exact:true}).tap();
  for(const target of targets){
    for(let i=0;i<3;i++){
      await page.getByRole('button',{name:'SHARD '+(i+1),exact:true}).tap();
      for(let n=0;n<target[i];n++)await page.getByRole('button',{name:'ROTATE ↻',exact:true}).tap();
    }
    await page.getByRole('button',{name:'CHECK REPAIR',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
