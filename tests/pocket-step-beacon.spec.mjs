import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-step-beacon.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){},L(){},O(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,343)};
}
test('repairs increasing and decreasing signals',()=>{
  const r=boot();
  for(const i of [1,0,2,1]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
  r.tap(0);expect(r.state.score).toBe(60);
});
test('ignores outside taps and ends after three errors',()=>{
  const r=boot();r.game.tap(10,343);r.game.tap(180,300);
  expect(r.state.errors).toBe(0);
  r.tap(0);r.tap(0);r.tap(0);expect(r.result()).toBe(false);
});
test('Android touch repairs a signal and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Step Beacon');
  await page.getByRole('button',{name:'Play Pocket Step Beacon',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width/2,y:b.height*343/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
