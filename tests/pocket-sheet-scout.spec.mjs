import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-sheet-scout.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:(c,r)=>game.tap(97+c*90,182+r*65)};
}
test('locates four spreadsheet addresses',()=>{
  const r=boot();for(const [c,row] of [[1,0],[2,2],[0,1],[2,0]]){r.game.draw();r.tap(c,row);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores headers and ends after three wrong cells',()=>{
  const r=boot();r.game.tap(30,182);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(0,0);
  expect(r.result()).toBe(false);
});
test('Android touch selects a cell and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sheet Scout');
  await page.getByRole('button',{name:'Play Pocket Sheet Scout',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*187/360,y:b.height*182/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
