import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fraction-regatta.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,tap:i=>game.tap(80+(i%2)*160,170+Math.floor(i/2)*100)};
}
test('launches all races in fraction order',()=>{
  const r=boot();
  for(const order of [[2,0,1,3],[1,3,0,2],[1,3,2,0]]){
    order.forEach(r.tap);r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(120);
});
test('undo and three incorrect launches',()=>{
  const r=boot();r.tap(2);r.tap(0);r.tap(2);expect(r.state.queue.length).toBe(0);
  for(let i=0;i<3;i++)r.tap(0);
  expect(r.result()).toBe(false);
});
test('touch launches a boat and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fraction Regatta');
  await page.getByRole('button',{name:'Play Pocket Fraction Regatta',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*80/360,y:b.height*270/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
