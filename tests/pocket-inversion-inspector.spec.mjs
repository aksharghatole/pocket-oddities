import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-inversion-inspector.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:i=>game.tap(60+i*80,305)};
}
test('counts descending pairs across three rows',()=>{
  const r=boot();
  // Counts are 1, 3 and 6. Each is the second sorted choice.
  for(let i=0;i<3;i++){r.game.draw();r.pick(1);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores outside taps and ends on three wrong counts',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(0);
  expect(r.result()).toBe(false);
});
test('Android touch selects a count and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Inversion Inspector');
  await page.getByRole('button',{name:'Play Pocket Inversion Inspector',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*140/360,y:b.height*305/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
