import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-shift-picker.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},L(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:i=>game.tap(150,140+i*54)};
}
test('schedules three maximum sets',()=>{
  const r=boot();
  for(const set of [[1,2,3],[0,2,3],[1,2,3,4]]){
    set.forEach(r.pick);r.game.draw();r.game.action('confirm');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('prevents overlaps and handles failed confirmations',()=>{
  const r=boot();r.pick(0);r.pick(1);expect(r.state.selected.size).toBe(1);
  r.game.action('clear');expect(r.state.selected.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('confirm');
  expect(r.result()).toBe(false);
});
test('Android touch selects a shift and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shift Picker');
  await page.getByRole('button',{name:'Play Pocket Shift Picker',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const i of [1,2,3])await canvas.tap({position:{x:b.width*150/360,y:b.height*(140+i*54)/450}});
  await page.getByRole('button',{name:'CONFIRM'}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
