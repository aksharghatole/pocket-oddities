import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-turntable-stamp.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){},L(){},O(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i-0.5)*320/3,343)};
}
test('aligns stamps across clockwise wraparound',()=>{
  const r=boot();
  for(const n of [1,3,2,1]){r.game.draw();r.tap(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects outside taps and ends after three mistakes',()=>{
  const r=boot();r.game.tap(0,343);expect(r.state.errors).toBe(0);
  r.tap(2);r.tap(2);r.tap(2);expect(r.result()).toBe(false);
});
test('Android touch aligns a stamp and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Turntable Stamp');
  await page.getByRole('button',{name:'Play Pocket Turntable Stamp',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*73/360,y:b.height*343/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
