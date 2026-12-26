import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-gray-dial.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:n=>game.tap(60+n%4*80,318+Math.floor(n/4)*56)};
}
test('tunes all four Gray code stations',()=>{
  const r=boot();for(const n of [3,6,1,5]){r.game.draw();r.tap(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects wrong stations and ignores outside taps',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch tunes a station and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gray Dial');
  await page.getByRole('button',{name:'Play Pocket Gray Dial',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*300/360,y:b.height*318/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
