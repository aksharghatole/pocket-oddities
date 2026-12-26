import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-rank-shuttle.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function swap(r,i){r.game.tap(30+300/(r.state.line.length)*i,288);}
test('all carriages can be sorted within budget',()=>{
  const r=boot();
  for(const swaps of [[1,2],[1,2,1,3],[1,2,1,3,4,3,2]]){
    swaps.forEach(i=>swap(r,i));r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('reset restores moves and repeated waste ends the game',()=>{
  const r=boot();swap(r,1);r.game.action('reset');expect(r.state.moves).toBe(0);
  for(let i=0;i<9;i++)swap(r,3);
  expect(r.result()).toBe(false);
});
test('Android touch swaps seats and resets',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rank Shuttle');
  await page.getByRole('button',{name:'Play Pocket Rank Shuttle',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*105/360,y:box.height*288/450}});
  await page.getByRole('button',{name:'RESET',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
