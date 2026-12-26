import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-subsea-cable-splicer.js',import.meta.url),'utf8');
const layouts=[[2,0,3,1],[1,3,0,2],[3,2,1,0]];
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w,message){result={won:w,message};state.ended=true;}});
  game.init();
  return {game,state,result:()=>result};
}
function solve(game,layout){
  const current=layout.slice();
  for(let i=0;i<4;i++){
    if(current[i]===i)continue;
    const j=current.indexOf(i,i+1);
    game.tap(50+i*79,280);
    game.tap(50+j*79,280);
    [current[i],current[j]]=[current[j],current[i]];
  }
  game.action('test');
}
test('draws the cable tray without runtime errors',()=>{ const r=boot(); expect(()=>r.game.draw()).not.toThrow(); });
test('repairs all three fiber trays for a perfect score',()=>{
  const r=boot();
  for(const layout of layouts)solve(r.game,layout);
  expect(r.result().won).toBe(true);expect(r.state.score).toBe(60);
});
test('three mismatched splice tests end the shift',()=>{
  const r=boot();
  for(let i=0;i<3;i++)r.game.action('test');
  expect(r.result().won).toBe(false);
});
test('swapping the same connector clears the selection',()=>{
  const r=boot();r.game.tap(50,280);r.game.tap(50,280);
  expect(r.state.selected).toBe(-1);
});
test('restart restores the first damaged tray and timer',()=>{
  const r=boot();r.game.tap(50,280);r.game.action('test');r.game.action('restart');
  expect(r.state.tray).toBe(0);expect(r.state.errors).toBe(0);expect(r.state.remaining).toBe(105);
});
test('timeout ends an unfinished repair',()=>{
  const r=boot();r.game.update(106);expect(r.result().won).toBe(false);
});
test('Android touchscreen completes all three trays',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Subsea Cable Splicer');
  await page.getByRole('button',{name:'Play Pocket Subsea Cable Splicer',exact:true}).tap();
  const canvas=page.locator('#arena');
  for(const layout of layouts){
    const current=layout.slice();
    for(let i=0;i<4;i++){
      if(current[i]===i)continue;
      const j=current.indexOf(i,i+1);
      await canvas.tap({position:{x:50+i*79,y:280}});
      await canvas.tap({position:{x:50+j*79,y:280}});
      [current[i],current[j]]=[current[j],current[i]];
    }
    await page.getByRole('button',{name:'TEST SPLICE',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
