import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-unit-sums.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:i=>game.tap(180,165+i*40)};
}
test('balances four trays',()=>{
  const r=boot();for(const set of [[1,4],[0,4],[0,2],[0,1,4]]){
    set.forEach(r.pick);r.game.draw();r.game.action('confirm');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('toggles slices and rejects failed trays',()=>{
  const r=boot();r.pick(0);r.pick(0);expect(r.state.chosen.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('confirm');expect(r.result()).toBe(false);
});
test('Android touch selects slices and confirms',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Unit Sums');
  await page.getByRole('button',{name:'Play Pocket Unit Sums',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const y of [205,325])await canvas.tap({position:{x:b.width*180/360,y:b.height*y/450}});
  await page.getByRole('button',{name:'CONFIRM'}).tap();
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
});
