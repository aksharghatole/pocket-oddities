import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-fold-press.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){},L(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:n=>game.tap(60+n%2*160,270+Math.floor(n/2)*88)};
}
test('unfolds three sheets',()=>{
  const r=boot();for(const n of [0,1,2]){r.game.draw();r.pick(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('wrong patterns cost lives and outside taps are ignored',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(1);expect(r.result()).toBe(false);
});
test('Android touch selects pattern and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fold Press');
  await page.getByRole('button',{name:'Play Pocket Fold Press',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*60/360,y:b.height*270/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
