import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-letter-sum.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:n=>game.tap(52+Math.floor(n/2)*64,339+(n%2)*38)};
}
test('solves four digit equations',()=>{
  const r=boot();for(const n of [2,5,3,6]){r.game.draw();r.tap(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ends after three wrong digits',()=>{
  const r=boot();r.game.tap(10,339);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch solves a digit and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Letter Sum');
  await page.getByRole('button',{name:'Play Pocket Letter Sum',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*116/360,y:b.height*339/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
