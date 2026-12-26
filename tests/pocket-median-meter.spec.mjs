import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-median-meter.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  const tap=i=>game.tap(94+(i%2)*160,157+Math.floor(i/2)*85);
  return {game,state,tap,result:()=>result};
}
test('finds the median of all four samples',()=>{
  const r=boot();
  for(const i of [2,2,4,4]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores gaps and ends after three wrong readings',()=>{
  const r=boot();r.game.tap(175,155);
  expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch selects a median and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Median Meter');
  await page.getByRole('button',{name:'Play Pocket Median Meter',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*94/360,y:box.height*242/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
