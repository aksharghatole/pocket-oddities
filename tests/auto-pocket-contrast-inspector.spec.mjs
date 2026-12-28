import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-contrast-inspector.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,outcome=null,buttons=[];
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','T','L','panel'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,game,state,buttons:()=>buttons,outcome:()=>outcome};
}
function solve(g,target){
  while(g.state.ink>target)g.game.action('ink-down');
  g.game.action('test');
}
test('registers the contrast audit and four touch controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Contrast Inspector','puzzle']);
  expect(g.buttons().map(x=>x[1])).toEqual(['ink-down','ink-up','test','restart']);
  expect(g.state.ink).toBe(35);expect(g.state.t).toBe(110);
});
test('all three samples meet AA at the lightest passing step for 60 points',()=>{
  const g=boot();solve(g,15);solve(g,10);solve(g,5);
  expect(g.state.score).toBe(60);expect(g.state.level).toBe(3);
  expect(g.outcome()?.won).toBe(true);
});
test('rejects contrast below 4.5 to one',()=>{
  const g=boot();g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.level).toBe(1);
});
test('rejects unnecessarily dark ink even when contrast passes',()=>{
  const g=boot();for(let i=0;i<5;i++)g.game.action('ink-down');
  g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.level).toBe(1);
});
test('three failed audits end the session and block later actions',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
  const before=g.state.ink;g.game.action('ink-down');expect(g.state.ink).toBe(before);
});
test('ink controls stay between zero and one hundred percent',()=>{
  const g=boot();for(let i=0;i<30;i++)g.game.action('ink-down');expect(g.state.ink).toBe(0);
  for(let i=0;i<30;i++)g.game.action('ink-up');expect(g.state.ink).toBe(100);
});
test('restart restores first sample, score, misses and timer',()=>{
  const g=boot();solve(g,15);g.game.action('restart');
  expect(g.state.level).toBe(1);expect(g.state.ink).toBe(35);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(110);
});
test('timeout ends an unfinished audit',()=>{
  const g=boot();g.game.timeout();expect(g.outcome()?.won).toBe(false);
});
test('320px Android touchscreen completes all three contrast audits',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Contrast Inspector');
  await page.getByRole('button',{name:'Play Pocket Contrast Inspector',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const darker of [4,4,4]){
    for(let i=0;i<darker;i++)await tap('INK DARKER');
    await tap('TEST CONTRAST');
  }
  await expect(page.locator('#score')).toHaveText('60');
});
