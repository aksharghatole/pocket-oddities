import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-hull-harbor.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('marks all boundary corners',()=>{
  const r=boot();
  for(const pts of [[[80,110],[280,110],[180,280]],[[75,105],[280,105],[280,275],[75,275]],[[180,75],[290,155],[250,285],[110,285],[70,155]]]){
    for(const p of pts){r.game.tap(...p);r.game.draw();}
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects cargo and ignores duplicate marks',()=>{
  const r=boot();r.game.tap(80,110);r.game.tap(80,110);
  expect(r.state.score).toBe(5);
  for(let i=0;i<3;i++)r.game.tap(180,165);
  expect(r.result()).toBe(false);
});
test('Android touch marks a corner and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hull Harbor');
  await page.getByRole('button',{name:'Play Pocket Hull Harbor',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*80/360,y:b.height*110/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
