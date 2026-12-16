import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-adjacent-sort.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  const tap=i=>game.tap(20+(i+0.5)*320/state.row.length,208);
  return {game,state,tap,result:()=>result};
}
test('sorts all rows using adjacent swaps',()=>{
  const r=boot();
  for(const i of [0,1, 0,1,2,0, 0,1,2,3,0,2,1]){
    r.tap(i);r.tap(i+1);r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('nonadjacent selections do not swap and budget ends play',()=>{
  const r=boot();r.tap(0);r.tap(2);
  expect(r.state.swaps).toBe(0);
  r.tap(3);
  for(let j=0;j<3;j++){r.tap(2);r.tap(3);}
  expect(r.result()).toBe(false);
});
test('Android touch swaps neighboring tiles',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Adjacent Sort');
  await page.getByRole('button',{name:'Play Pocket Adjacent Sort',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const x of [60,140,140,220])await canvas.tap({position:{x:box.width*x/360,y:box.height*208/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
