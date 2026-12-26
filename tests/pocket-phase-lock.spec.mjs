import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-phase-lock.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','O','L'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('three target combinations open all locks',()=>{
  const r=boot();
  for(const sequence of [['three','three','five'],['three','five','five'],['five','five','five']]){
    sequence.forEach(n=>r.game.action(n));r.game.draw();
  }
  expect(r.state.score).toBe(60);expect(r.result()).toBe(true);
});
test('reset is free and three missed targets end the game',()=>{
  const r=boot();r.game.action('five');r.game.action('reset');
  expect(r.state.pos).toBe(0);expect(r.state.tries).toBe(3);
  for(let i=0;i<9;i++)r.game.action('three');
  expect(r.result()).toBe(false);
});
test('Android touch rotates and resets the lock',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Phase Lock');
  await page.getByRole('button',{name:'Play Pocket Phase Lock',exact:true}).tap();
  for(const label of ['+3','+3','+5'])await page.getByRole('button',{name:label,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'RESET',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
