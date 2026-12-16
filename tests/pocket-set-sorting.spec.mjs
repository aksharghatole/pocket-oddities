import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-set-sorting.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('sorts all tokens into overlapping sets',()=>{
  const r=boot();
  for(const i of [1,3,0,2,2,1,3,0,1,2,0,3]){
    r.game.draw();r.game.action(['left','both','right','neither'][i]);
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('three incorrect placements end the game',()=>{
  const r=boot();
  for(let i=0;i<3;i++)r.game.action('neither');
  expect(r.result()).toBe(false);
});
test('Android touch sorts a token and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Set Sorting');
  await page.getByRole('button',{name:'Play Pocket Set Sorting',exact:true}).tap();
  await page.getByRole('button',{name:'BOTH',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
