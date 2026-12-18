import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-weekday-wheel.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:i=>game.tap(60+i%4*80,250+Math.floor(i/4)*80)};
}
test('handles forward, backward and multiweek offsets',()=>{
  const r=boot();for(const i of [3,2,4,1]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects wrong days and ignores empty cells',()=>{
  const r=boot();r.tap(7);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch selects a weekday and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Weekday Wheel');
  await page.getByRole('button',{name:'Play Pocket Weekday Wheel',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*300/360,y:b.height*250/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
