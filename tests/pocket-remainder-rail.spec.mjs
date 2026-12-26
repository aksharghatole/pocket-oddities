import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-remainder-rail.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:n=>game.tap(60+(n%4)*80,281+Math.floor(n/4)*80)};
}
test('dispatches all four stations',()=>{
  const r=boot();
  for(const n of [2,3,1,3]){r.game.draw();r.tap(n);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('three incorrect dispatches end play',()=>{
  const r=boot();for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('Android touch dispatches a station',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Remainder Rail');
  await page.getByRole('button',{name:'Play Pocket Remainder Rail',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*220/360,y:box.height*281/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
