import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-short-job.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:i=>game.tap(100+i%2*155,155+Math.floor(i/2)*80)};
}
test('dispatches every queue shortest first',()=>{
  const r=boot();
  for(const order of [[1,3,2,0],[3,1,4,2,0],[2,4,1,5,3,0]])
    for(const i of order){r.tap(i);r.game.draw();}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(150);
});
test('rejects long jobs and ignores outside taps',()=>{
  const r=boot();r.game.tap(0,0);r.tap(1);r.tap(0);r.tap(0);r.tap(0);
  expect(r.result()).toBe(false);expect(r.state.score).toBe(10);
});
test('Android touch dispatches a job and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Short Job');
  await page.getByRole('button',{name:'Play Pocket Short Job',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*255/360,y:b.height*155/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
