import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-tree-pruner.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},L(){},O(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('prunes loops while preserving connectivity',()=>{
  const r=boot();
  r.game.tap(180,110);r.game.draw();
  r.game.tap(180,110);r.game.tap(180,190);r.game.draw();
  r.game.tap(232.5,130);r.game.tap(212.5,187.5);r.game.tap(147.5,187.5);r.game.draw();
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects bridge cuts and ignores outside taps',()=>{
  const r=boot();r.game.tap(180,110);r.game.tap(180,110);
  r.game.tap(10,400);r.game.tap(180,110);
  expect(r.state.errors).toBe(0);
});
test('Android touch prunes a line and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tree Pruner');
  await page.getByRole('button',{name:'Play Pocket Tree Pruner',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*180/360,y:b.height*110/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
