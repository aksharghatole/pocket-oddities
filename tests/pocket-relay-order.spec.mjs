import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-relay-order.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(100+(i%2)*160,190+Math.floor(i/2)*110)};
}
test('powers all four circuits in dependency order',()=>{
  const r=boot();
  for(const i of [0,1,2,3,3,2,0,1,1,3,0,2,3,0,2,1]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(80);
});
test('invalid taps trip protection without powering relays',()=>{
  const r=boot();r.tap(3);r.tap(3);r.tap(3);
  expect(r.result()).toBe(false);expect(r.state.score).toBe(0);
});
test('Android touch powers a relay and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Relay Order');
  await page.getByRole('button',{name:'Play Pocket Relay Order',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*100/360,y:b.height*190/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
