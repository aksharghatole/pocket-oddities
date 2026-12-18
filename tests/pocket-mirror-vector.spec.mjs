import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-mirror-vector.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:(x,y)=>game.tap(180+x*50,230-y*50)};
}
test('reflects all four points',()=>{
  const r=boot();for(const [x,y] of [[-1,2],[-2,-1],[-1,2],[1,-2]]){
    r.game.draw();r.pick(x,y);
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects wrong points and ignores outside taps',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(1,2);expect(r.result()).toBe(false);
});
test('Android touch reflects a point and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mirror Vector');
  await page.getByRole('button',{name:'Play Pocket Mirror Vector',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*130/360,y:b.height*130/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
