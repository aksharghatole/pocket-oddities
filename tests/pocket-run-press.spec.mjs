import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-run-press.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,cut:i=>game.tap(28+i*44,270)};
}
test('compresses all ribbons',()=>{
  const r=boot();
  for(const cuts of [[2,4],[1,5],[1,3,5]]){
    cuts.forEach(r.cut);r.game.draw();r.game.action('press');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('toggles and clears cuts and ends after errors',()=>{
  const r=boot();r.cut(1);r.cut(1);expect(r.state.cuts.size).toBe(0);
  r.cut(2);r.game.action('clear');expect(r.state.cuts.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('press');expect(r.result()).toBe(false);
});
test('Android touch marks gaps and presses a ribbon',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Run Press');
  await page.getByRole('button',{name:'Play Pocket Run Press',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const i of [2,4])await canvas.tap({position:{x:b.width*(28+i*44)/360,y:b.height*270/450}});
  await page.getByRole('button',{name:'PRESS',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
