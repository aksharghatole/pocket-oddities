import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-domino-dock.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(84+(i%4)*64,137+Math.floor(i/4)*64)};
}
test('covers all docks',()=>{
  const r=boot();
  for(const pairs of [[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11]],[[1,2],[4,5],[6,7],[8,9],[10,11],[13,14]],[[0,1],[2,3],[4,8],[7,11],[12,13],[14,15]]]){
    for(const pair of pairs)pair.forEach(r.tap);
    r.game.draw();
  }
  expect(r.result()).toBe(true);
});
test('lifts pallets and rejects invalid pairs',()=>{
  const r=boot();r.tap(0);r.tap(1);r.tap(0);expect(r.state.pallets.length).toBe(0);
  for(let i=0;i<3;i++){r.tap(0);r.tap(3);}
  expect(r.result()).toBe(false);
});
test('touch places a pallet and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Domino Dock');
  await page.getByRole('button',{name:'Play Pocket Domino Dock',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const x of [84,148])await canvas.tap({position:{x:b.width*x/360,y:b.height*137/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
