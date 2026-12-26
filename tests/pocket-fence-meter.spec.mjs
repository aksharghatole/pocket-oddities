import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fence-meter.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,364)};
}
test('measures all four gardens including the inner hole',()=>{
  const r=boot();for(let i=0;i<4;i++){r.game.draw();r.tap([0,1,2,0][i]);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects wrong answers and ignores outside taps',()=>{
  const r=boot();r.game.tap(10,364);expect(r.state.errors).toBe(0);
  r.tap(1);r.tap(2);r.tap(1);expect(r.result()).toBe(false);
});
test('Android touch measures a garden and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fence Meter');
  await page.getByRole('button',{name:'Play Pocket Fence Meter',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*73/360,y:b.height*364/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
