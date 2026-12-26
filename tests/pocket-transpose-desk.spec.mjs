import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-transpose-desk.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result};
}
test('transposes both matrices',()=>{
  const r=boot();
  for(const [rows,cols] of [[2,3],[3,2]]){
    for(let dr=0;dr<cols;dr++)for(let dc=0;dc<rows;dc++){
      r.game.draw();
      r.game.tap(24+(dr+0.5)*312/cols,290+(dc+0.5)*120/rows);
    }
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(180);
});
test('rejects wrong cells and ends after three errors',()=>{
  const r=boot();r.game.tap(10,320);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.game.tap(180,320);
  expect(r.result()).toBe(false);
});
test('Android touch selects a cell and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Transpose Desk');
  await page.getByRole('button',{name:'Play Pocket Transpose Desk',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*76/360,y:b.height*320/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
