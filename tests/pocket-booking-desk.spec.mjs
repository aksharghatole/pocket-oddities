import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-booking-desk.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,slot:i=>game.tap(180,110+i*56),check:()=>game.tap(180,367)};
}
test('books optimal schedules including touching endpoints',()=>{
  const r=boot();
  for(const slots of [[0,2,3],[1,2,3],[1,2,3]]){
    slots.forEach(r.slot);r.game.draw();r.check();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects overlapping schedules and ends after three errors',()=>{
  const r=boot();r.slot(0);r.slot(1);r.check();r.check();r.check();
  expect(r.result()).toBe(false);
});
test('Android touch selects appointments',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Booking Desk');
  await page.getByRole('button',{name:'Play Pocket Booking Desk',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const i of [0,2,3])await canvas.tap({position:{x:b.width/2,y:b.height*(110+i*56)/450}});
  await canvas.tap({position:{x:b.width/2,y:b.height*367/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
