import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-set-intersection.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,cell:n=>game.tap(20+(n-0.5)*320/6,280),check:()=>game.tap(180,375)};
}
test('finds intersections including empty set',()=>{
  const r=boot();
  for(const nums of [[2,4],[3],[],[1,3,6]]){
    nums.forEach(r.cell);r.game.draw();r.check();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('deselects and rejects three incorrect submissions',()=>{
  const r=boot();r.cell(1);r.cell(1);r.check();r.check();r.check();
  expect(r.result()).toBe(false);
});
test('Android touch selects shared elements',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Set Intersection');
  await page.getByRole('button',{name:'Play Pocket Set Intersection',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const n of [2,4])await canvas.tap({position:{x:b.width*(20+(n-0.5)*320/6)/360,y:b.height*280/450}});
  await canvas.tap({position:{x:b.width/2,y:b.height*375/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
