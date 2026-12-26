import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-circle-evict.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},O(){},S(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick(i,n){const a=2*Math.PI*i/n-Math.PI/2;game.tap(180+105*Math.cos(a),235+105*Math.sin(a));}};
}
test('finds survivors in three circles',()=>{
  const r=boot();for(const [i,n] of [[2,5],[0,6],[6,7]]){r.game.draw();r.pick(i,n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores outside taps and ends after three misses',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(0,5);expect(r.result()).toBe(false);
});
test('Android touch selects a survivor',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Circle Evict');
  await page.getByRole('button',{name:'Play Pocket Circle Evict',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox(),a=4*Math.PI/5-Math.PI/2;
  await canvas.tap({position:{x:b.width*(180+105*Math.cos(a))/360,y:b.height*(235+105*Math.sin(a))/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
});
