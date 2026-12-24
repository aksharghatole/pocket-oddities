import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-canal-lockmaster.js',import.meta.url),'utf8');
const plans=[[1,3],[3,0],[0,4]];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function clearLock(g,entry,exit){
  g.game.action('open-entry');g.game.action('move');
  while(g.state.chamber<exit)g.game.action('raise');
  while(g.state.chamber>exit)g.game.action('lower');
  g.game.action('open-exit');g.game.action('move');
}
test('registers the lock with seven large touch controls and a 120-second shift',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Canal Lockmaster');
  expect(g.buttons).toHaveLength(7);expect(g.state.remaining).toBe(120);
});
test('all three locks can be navigated by matching chamber levels',()=>{
  const g=boot();for(const [entry,exit] of plans)clearLock(g,entry,exit);
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.stage).toBe(2);
});
test('rejects opening an exit gate at the wrong water level',()=>{
  const g=boot();g.game.action('open-entry');g.game.action('move');g.game.action('open-exit');
  expect(g.state.gate).toBe(null);expect(g.state.errors).toBe(1);
});
test('water cannot be pumped while a gate is open or boat is outside',()=>{
  const g=boot();g.game.action('raise');expect(g.state.errors).toBe(1);
  g.game.action('open-entry');g.game.action('raise');expect(g.state.errors).toBe(2);
  expect(g.state.chamber).toBe(1);
});
test('three unsafe operations stop the lock shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('open-exit');
  expect(g.outcome()?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('restart resets the boat, water, score, errors and timer',()=>{
  const g=boot();clearLock(g,...plans[0]);g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.boat).toBe('dock');expect(g.state.chamber).toBe(1);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished shift',()=>{
  const g=boot();for(let i=0;i<120;i++)g.game.update(1);expect(g.outcome()?.won).toBe(false);
});
test('draw is safe before and after victory',()=>{
  const g=boot();g.game.draw();for(const [entry,exit] of plans)clearLock(g,entry,exit);
  g.game.draw();expect(g.outcome()?.won).toBe(true);
});
test('Android compact touchscreen can operate all three locks',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Canal Lockmaster');
  await page.getByRole('button',{name:'Play Pocket Canal Lockmaster',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const [entry,exit] of plans){
    await tap('OPEN ENTRY');await tap('MOVE BOAT');
    for(let i=entry;i<exit;i++)await tap('RAISE WATER');
    for(let i=entry;i>exit;i--)await tap('LOWER WATER');
    await tap('OPEN EXIT');await tap('MOVE BOAT');
  }
  await expect(page.locator('#score')).toHaveText('60');
});
