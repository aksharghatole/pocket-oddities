import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-nonogram.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,cell:i=>game.tap(125+i%3*70,185+Math.floor(i/3)*70),check:()=>game.tap(195,403)};
}
test('restores all three pictures',()=>{
  const r=boot();
  for(const cells of [[1,3,4,5,7],[0,2,3,4,5,6,8],[0,1,2,4,7]]){
    for(const i of cells)r.cell(i);
    r.game.draw();r.check();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('toggles cells and rejects three incorrect pictures',()=>{
  const r=boot();r.cell(0);r.cell(0);expect(r.state.cells[0]).toBe(0);
  r.check();r.check();r.check();expect(r.result()).toBe(false);
});
test('Android touch fills a cell and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Nonogram');
  await page.getByRole('button',{name:'Play Pocket Nonogram',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*125/360,y:b.height*255/450}});
  await canvas.tap({position:{x:b.width*195/360,y:b.height*185/450}});
  await canvas.tap({position:{x:b.width*195/360,y:b.height*255/450}});
  await canvas.tap({position:{x:b.width*265/360,y:b.height*255/450}});
  await canvas.tap({position:{x:b.width*195/360,y:b.height*325/450}});
  await canvas.tap({position:{x:b.width*195/360,y:b.height*403/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
