import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-reversi-reef.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {state,game,result:()=>result,tap:i=>game.tap(50+i%6*52,120+Math.floor(i/6)*52)};
}
test('legal opening flips disks and receives a reply',()=>{
  const r=boot();r.tap(0);expect(r.state.score).toBe(0);
  r.tap(9);expect(r.state.score).toBe(5);expect(r.state.board[15]).toBe(1);
  expect(r.state.board.filter(v=>v===-1).length).toBeGreaterThan(2);r.game.draw();
});
test('timeout ends unfinished match',()=>{
  const r=boot();r.game.timeout();expect(r.result()).toBe(false);
});
test('touch places a disk and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Reversi Reef');
  await page.getByRole('button',{name:'Play Pocket Reversi Reef',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*206/360,y:b.height*172/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
