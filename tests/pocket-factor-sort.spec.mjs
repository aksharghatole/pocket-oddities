import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-factor-sort.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,toggle:i=>game.tap(100+(i%2)*160,197+Math.floor(i/2)*85),check:()=>game.tap(180,378)};
}
test('sorts all divisor cards',()=>{
  const r=boot();
  for(const indices of [[0,1,3],[1,3],[0,2]]){
    for(const i of indices)r.toggle(i);
    r.game.draw();r.check();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects incomplete cards three times',()=>{
  const r=boot();r.game.tap(5,197);expect(r.state.selected).toBe(0);
  r.check();r.check();r.check();expect(r.result()).toBe(false);
});
test('Android touch selects a divisor and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Factor Sort');
  await page.getByRole('button',{name:'Play Pocket Factor Sort',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*100/360,y:b.height*197/450}});
  await canvas.tap({position:{x:b.width*260/360,y:b.height*197/450}});
  await canvas.tap({position:{x:b.width*260/360,y:b.height*282/450}});
  await canvas.tap({position:{x:b.width/2,y:b.height*378/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
