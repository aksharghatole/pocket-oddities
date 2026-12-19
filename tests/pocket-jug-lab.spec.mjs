import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-jug-lab.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('measures four litres and advances',()=>{
  const r=boot();
  r.game.tap(250,200);r.game.action('fill');r.game.action('pour');
  expect(Array.from(r.state.vol)).toEqual([3,2]);
  r.game.tap(80,200);r.game.action('empty');
  r.game.tap(250,200);r.game.action('pour');
  r.game.action('fill');r.game.action('pour');
  expect(r.state.round).toBe(1);expect(r.state.score).toBe(30);r.game.draw();
});
test('no-op moves do not consume budget',()=>{
  const r=boot();r.game.action('pour');r.game.action('empty');
  expect(r.state.moves).toBe(0);r.game.timeout();expect(r.result()).toBe(false);
});
test('touch selects and fills a jug',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Jug Lab');
  await page.getByRole('button',{name:'Play Pocket Jug Lab',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*250/360,y:b.height*200/450}});
  await page.getByRole('button',{name:'FILL',exact:true}).tap();
  await page.getByRole('button',{name:'POUR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
