import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-stamp-coverage.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){},L(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,stamp:i=>game.tap(30+i*50,310)};
}
test('covers all routes with minimum stamps',()=>{
  const r=boot();
  for(const set of [[2,4],[1,5],[2,5]]){
    set.forEach(r.stamp);r.game.draw();r.game.action('confirm');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('toggles, clears and rejects incomplete routes',()=>{
  const r=boot();r.stamp(2);r.stamp(2);expect(r.state.stamps.size).toBe(0);
  r.stamp(3);r.game.action('clear');expect(r.state.stamps.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('confirm');
  expect(r.result()).toBe(false);
});
test('Android touch places stamps and confirms',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Stamp Coverage');
  await page.getByRole('button',{name:'Play Pocket Stamp Coverage',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const i of [2,4])await canvas.tap({position:{x:b.width*(30+i*50)/360,y:b.height*310/450}});
  await page.getByRole('button',{name:'CONFIRM',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
