import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-euclid.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,340)};
}
test('finds all three GCDs',()=>{
  const r=boot();
  while(!r.state.ended){r.game.draw();r.tap(0);}
  expect(r.result()).toBe(true);expect(r.state.round).toBe(3);
});
test('rejects outside taps and loses after three errors',()=>{
  const r=boot();r.game.tap(10,340);expect(r.state.errors).toBe(0);
  r.tap(1);r.tap(1);r.tap(1);expect(r.result()).toBe(false);
});
test('Android touch chooses remainder and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Euclid');
  await page.getByRole('button',{name:'Play Pocket Euclid',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*0.2,y:b.height*340/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
