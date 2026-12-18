import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-city-blocks.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){},L(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:(x,y)=>game.tap(74+x*70,134+y*70)};
}
test('solves four street distance maps',()=>{
  const r=boot();for(const [x,y] of [[3,1],[0,0],[1,0],[2,3]]){r.game.draw();r.tap(x,y);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects diagonal shortcut and outside taps',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(1,1);
  expect(r.result()).toBe(false);
});
test('Android touch selects an intersection and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket City Blocks');
  await page.getByRole('button',{name:'Play Pocket City Blocks',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*284/360,y:b.height*204/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
