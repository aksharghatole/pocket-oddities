import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-latin-grid.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:n=>game.tap(20+(n-0.5)*320/3,364)};
}
test('completes four Latin squares',()=>{
  const r=boot();for(const n of [2,3,1,3]){r.game.draw();r.tap(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects repeated digits and outside taps',()=>{
  const r=boot();r.game.tap(10,364);expect(r.state.errors).toBe(0);
  r.tap(1);r.tap(3);r.tap(1);expect(r.result()).toBe(false);
});
test('Android touch fills a hole and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Latin Grid');
  await page.getByRole('button',{name:'Play Pocket Latin Grid',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*180/360,y:b.height*364/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
