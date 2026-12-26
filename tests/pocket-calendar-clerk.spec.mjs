import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-calendar-clerk.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function tap(g,i){g.tap(80+i%3*100,185+Math.floor(i/3)*70);}
test('weekday calculations wrap across weeks',()=>{
  const r=boot();for(const i of [3,2,5]){tap(r.game,i);expect(()=>r.game.draw()).not.toThrow();}
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('wrong weekdays exhaust attempts',()=>{
  const r=boot();for(let i=0;i<3;i++)tap(r.game,0);
  expect(r.outcome()).toBe(false);
});
test('Android touch books a weekday and returns home',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Calendar Clerk');
  await page.getByRole('button',{name:'Play Pocket Calendar Clerk',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*80/360,y:box.height*255/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
