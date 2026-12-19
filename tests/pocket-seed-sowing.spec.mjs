import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seed-sowing.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {state,game,result:()=>result,tap:i=>game.tap(70+i*44,284)};
}
test('sows seeds and grants a store bonus',()=>{
  const r=boot();r.tap(3);
  expect(r.state.pits[3]).toBe(0);expect(r.state.pits[6]).toBe(1);
  expect(r.state.pits.reduce((a,b)=>a+b,0)).toBe(36);
  expect(r.state.note).toBe('Extra turn!');r.game.draw();
});
test('ignores empty pits and resolves a finished board',()=>{
  const r=boot();r.state.pits.fill(0);r.state.pits[5]=1;r.state.pits[7]=2;
  r.tap(2);expect(r.state.pits[5]).toBe(1);
  r.tap(5);expect(r.state.ended).toBe(true);
  expect(r.state.pits[13]).toBe(2);
});
test('touch sows a pit and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seed Sowing');
  await page.getByRole('button',{name:'Play Pocket Seed Sowing',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*202/360,y:b.height*284/450}});
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
