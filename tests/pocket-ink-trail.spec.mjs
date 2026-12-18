import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ink-trail.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  const pts=[[90,105],[270,105],[270,275],[90,275],[180,190]];
  return {game,state,result:()=>result,tap:i=>game.tap(...pts[i])};
}
test('traces all networks without repeating an edge',()=>{
  const r=boot();
  for(const path of [[0,1,2,0],[0,1,2,3,0,2],[2,1,0,3,2,4,0]]){
    for(const i of path)r.tap(i);
    r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(70);
});
test('rejects repeated edges and invalid starts',()=>{
  const r=boot();r.game.tap(0,0);r.tap(0);r.tap(1);r.tap(0);
  expect(r.state.errors).toBe(1);r.tap(0);r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch traces a line and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ink Trail');
  await page.getByRole('button',{name:'Play Pocket Ink Trail',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const x of [90,270])await canvas.tap({position:{x:b.width*x/360,y:b.height*105/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
