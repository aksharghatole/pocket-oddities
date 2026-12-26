import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-gate-panel.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,a:()=>game.tap(180,160),b:()=>game.tap(180,230),check:()=>game.tap(180,377)};
}
test('routes all four gates',()=>{
  const r=boot();r.a();r.b();r.check();r.a();r.check();r.check();r.a();r.b();r.check();
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects incorrect outputs and ignores outside taps',()=>{
  const r=boot();r.game.tap(10,377);expect(r.state.errors).toBe(0);
  r.check();r.check();r.check();expect(r.result()).toBe(false);
});
test('Android touch toggles inputs and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gate Panel');
  await page.getByRole('button',{name:'Play Pocket Gate Panel',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const y of [160,230,377])await canvas.tap({position:{x:b.width/2,y:b.height*y/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
