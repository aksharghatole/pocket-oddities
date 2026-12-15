import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-signal-slots.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function pick(r,i){r.game.tap(180,139+i*48);}
test('optimal schedules complete all shifts',()=>{
  const r=boot();
  for(const picks of [[1,2,3],[1,2,3,4],[1,3,4,5]]){
    picks.forEach(i=>pick(r,i));r.game.draw();r.game.action('send');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('overlap and incomplete schedules are rejected',()=>{
  const r=boot();pick(r,0);pick(r,1);r.game.action('send');
  expect(r.state.tries).toBe(2);r.game.action('clear');
  r.game.action('send');r.game.action('send');expect(r.result()).toBe(false);
});
test('Android touch reserves broadcasts and transmits',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Signal Slots');
  await page.getByRole('button',{name:'Play Pocket Signal Slots',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [1,2,3])await canvas.tap({position:{x:box.width*180/360,y:box.height*(139+i*48)/450}});
  await page.getByRole('button',{name:'TRANSMIT',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
