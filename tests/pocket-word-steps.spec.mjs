import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-word-steps.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:i=>game.tap(100+i%2*160,164+Math.floor(i/2)*48)};
}
test('completes three word ladders',()=>{
  const r=boot();
  for(const path of [[1,2,3],[1,2,3,4],[1,2,3,4,5]]){
    for(const i of path){r.tap(i);r.game.draw();}
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects multiple letter changes and revisits',()=>{
  const r=boot();r.tap(3);r.tap(1);r.tap(0);r.tap(0);
  expect(r.result()).toBe(false);expect(r.state.errors).toBe(3);
});
test('Android touch changes a letter and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Word Steps');
  await page.getByRole('button',{name:'Play Pocket Word Steps',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*260/360,y:b.height*164/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
