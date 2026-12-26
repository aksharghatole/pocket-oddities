import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-spiral-index.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,pick(n,x,y){const d=Math.floor(280/n),left=(360-d*n)/2;game.tap(left+(x+.5)*d,112+(y+.5)*d);}};
}
test('indexes all shells with rotated and reversed paths',()=>{
  const r=boot();
  // 6 at (1,2), 11 at (3,2) after transpose and rotation, 19 at (1,3).
  r.pick(3,1,2);expect(r.state.round).toBe(1);
  r.pick(4,3,2);expect(r.state.round).toBe(2);
  r.pick(5,1,3);expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores outside taps and charges hints once',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  r.game.action('hint');r.game.action('hint');expect(r.state.errors).toBe(1);
  r.pick(3,0,0);r.pick(3,0,0);expect(r.result()).toBe(false);
});
test('Android touch indexes a shell and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Spiral Index');
  await page.getByRole('button',{name:'Play Pocket Spiral Index',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*180/360,y:b.height*345/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
