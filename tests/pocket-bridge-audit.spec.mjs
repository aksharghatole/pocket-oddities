import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-bridge-audit.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:i=>game.tap(60+i%4*80,294+Math.floor(i/4)*68)};
}
test('finds the bridge in every network',()=>{
  const r=boot();for(const i of [3,4,3,3]){r.game.draw();r.pick(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects nonbridges and ignores empty slots',()=>{
  const r=boot();r.game.tap(300,360);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(0);expect(r.result()).toBe(false);
});
test('Android touch removes a bridge and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bridge Audit');
  await page.getByRole('button',{name:'Play Pocket Bridge Audit',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*300/360,y:b.height*294/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
