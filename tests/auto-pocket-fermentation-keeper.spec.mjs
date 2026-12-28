import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-fermentation-keeper.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,controls=[],outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){controls=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,game,state,controls,outcome:()=>outcome};
}
function setRound(g,hydrationDelta,temperatureDelta){
  const h=hydrationDelta>0?'hydration-up':'hydration-down';
  const t=temperatureDelta>0?'temperature-up':'temperature-down';
  for(let i=0;i<Math.abs(hydrationDelta/5);i++)g.game.action(h);
  for(let i=0;i<Math.abs(temperatureDelta);i++)g.game.action(t);
  g.game.action('test');
}
test('registers the fermentation game and six accessible touch controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Fermentation Keeper','strategy']);
  expect(g.controls.map(x=>x[1])).toEqual(['hydration-down','hydration-up','temperature-down','temperature-up','test','restart']);
});
test('solves all three starter batches for exactly 60 points',()=>{
  const g=boot();
  g.game.action('test');
  setRound(g,25,2);
  setRound(g,-25,-2);
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('rejects an unbalanced feed and permits correction',()=>{
  const g=boot();
  g.game.action('hydration-up');
  g.game.action('test');
  expect(g.state.errors).toBe(1);
  expect(g.state.round).toBe(0);
  g.game.action('hydration-down');
  g.game.action('test');
  expect(g.state.round).toBe(1);
});
test('three failed batch tests end the session',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.errors).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});
test('hydration and temperature controls respect their bounds',()=>{
  const g=boot();
  for(let i=0;i<20;i++)g.game.action('hydration-down');
  for(let i=0;i<20;i++)g.game.action('temperature-down');
  expect(g.state.hydration).toBe(75);
  expect(g.state.temperature).toBe(20);
  for(let i=0;i<20;i++)g.game.action('hydration-up');
  for(let i=0;i<20;i++)g.game.action('temperature-up');
  expect(g.state.hydration).toBe(125);
  expect(g.state.temperature).toBe(28);
});
test('restart restores the first feed, timer, errors and score',()=>{
  const g=boot();g.game.action('test');g.game.update(8);g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.hydration).toBe(100);
  expect(g.state.temperature).toBe(24);
  expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(120);
});
test('timeout ends the session and blocks further adjustments',()=>{
  const g=boot();g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('hydration-up');
  expect(g.state.hydration).toBe(100);
});
test('compact Android touchscreen completes all three starter batches',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fermentation Keeper');
  await page.getByRole('button',{name:'Play Pocket Fermentation Keeper',exact:true}).tap();
  await page.getByRole('button',{name:'TEST BATCH',exact:true}).tap();
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'HYDRATION +',exact:true}).tap();
  for(let i=0;i<2;i++)await page.getByRole('button',{name:'TEMP +',exact:true}).tap();
  await page.getByRole('button',{name:'TEST BATCH',exact:true}).tap();
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'HYDRATION −',exact:true}).tap();
  for(let i=0;i<2;i++)await page.getByRole('button',{name:'TEMP −',exact:true}).tap();
  await page.getByRole('button',{name:'TEST BATCH',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
