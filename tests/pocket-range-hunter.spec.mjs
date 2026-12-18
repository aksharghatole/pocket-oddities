import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-range-hunter.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:n=>game.tap(52+((n-1)%5)*64,188+Math.floor((n-1)/5)*80)};
}
test('narrows ranges and finds three secrets',()=>{
  const r=boot();r.tap(8);expect(r.state.low).toBe(9);
  r.tap(12);expect(r.state.high).toBe(11);r.tap(11);
  r.tap(4);r.tap(14);r.game.draw();
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores excluded numbers and limits probes',()=>{
  const r=boot();r.tap(1);r.tap(1);expect(r.state.probes).toBe(1);
  r.tap(2);r.tap(3);r.tap(4);expect(r.result()).toBe(false);
});
test('Android touch probes and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Range Hunter');
  await page.getByRole('button',{name:'Play Pocket Range Hunter',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*52/360,y:b.height*188/450}});
  await canvas.tap({position:{x:b.width*52/360,y:b.height*348/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
