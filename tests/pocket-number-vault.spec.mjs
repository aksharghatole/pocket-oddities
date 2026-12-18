import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-number-vault.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,guess(n){game.tap(52+(n-1)%5*64,138+Math.floor((n-1)/5)*Math.min(52,210/Math.ceil([9,16,25][state.round]/5)));}};
}
test('opens three vaults using directional clues',()=>{
  const r=boot();r.guess(5);expect(r.state.low).toBe(6);
  r.guess(8);expect(r.state.high).toBe(7);r.guess(6);
  r.guess(11);r.guess(19);r.game.draw();
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores excluded numbers and ends on exhausted guesses',()=>{
  const r=boot();r.guess(9);r.guess(9);expect(r.state.guesses).toBe(1);
  r.guess(1);r.guess(2);r.guess(3);expect(r.result()).toBe(false);
});
test('Android touch guesses and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Number Vault');
  await page.getByRole('button',{name:'Play Pocket Number Vault',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*52/360,y:b.height*190/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
