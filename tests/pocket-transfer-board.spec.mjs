import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../game-packs/auto-pocket-transfer-board.js', import.meta.url),'utf8');
function boot() {
  let factory, outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init(); return {game,state,outcome:()=>outcome};
}
function choose(game,i){game.tap(105+i%2*150,190+Math.floor(i/2)*94);}
test('valid connections complete all stations',()=>{
  const r=boot();
  for(const i of [2,2,1]) { choose(r.game,i); expect(()=>r.game.draw()).not.toThrow(); }
  expect(r.state.score).toBe(60); expect(r.outcome()).toBe(true);
});
test('late and early trains cost attempts',()=>{
  const r=boot(); choose(r.game,3); choose(r.game,1); choose(r.game,3);
  expect(r.state.tries).toBe(0); expect(r.outcome()).toBe(false);
});
test('Android touch selects a connection and returns home',async({page})=>{
  await page.setViewportSize({width:320,height:680}); await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Transfer Board');
  await page.getByRole('button',{name:'Play Pocket Transfer Board',exact:true}).tap();
  const canvas=page.locator('#arena'), box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*105/360,y:box.height*284/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
