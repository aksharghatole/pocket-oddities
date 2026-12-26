import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-platform-planner.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function select(game,i){game.tap(150,164+i*41);}
test('three nonoverlapping schedules win including adjacent intervals',()=>{
  const r=boot();
  for(const picks of [[0,2,3],[1,2,3],[1,2,3]]){
    picks.forEach(i=>select(r.game,i));
    expect(()=>r.game.draw()).not.toThrow();
    r.game.action('confirm');
  }
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('overlaps cost attempts and incomplete plans do not',()=>{
  const r=boot();r.game.action('confirm');expect(r.state.tries).toBe(3);
  [0,1,2].forEach(i=>select(r.game,i));
  for(let i=0;i<3;i++)r.game.action('confirm');
  expect(r.outcome()).toBe(false);
});
test('Android touch selects bookings and confirms a schedule',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Platform Planner');
  await page.getByRole('button',{name:'Play Pocket Platform Planner',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [0,2,3]) await canvas.tap({position:{x:box.width*150/360,y:box.height*(164+i*41)/450}});
  await page.getByRole('button',{name:'CONFIRM',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
