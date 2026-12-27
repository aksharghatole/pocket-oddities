import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-wind-chime-tuner.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T','S'].map(k=>[k,()=>{}])),
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game,result:()=>result};
}
test('registers tuning controls and initializes the first chime',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Wind Chime Tuner','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['loosen','tighten','ring','restart']);
  expect(g.state.tension).toBe(0);expect(g.state.timer).toBe(100);
});
test('tunes all three chimes to earn exactly 60 points',()=>{
  const g=boot();
  for(const a of ['tighten','tighten','tighten','ring','loosen','ring','tighten','ring'])g.game.action(a);
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('wrong note counts as a miss without advancing the score',()=>{
  const g=boot();g.game.action('ring');
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
});
test('three wrong notes end the tuning session',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('ring');
  expect(g.state.misses).toBe(3);expect(g.result().won).toBe(false);
});
test('tension is bounded and can be corrected before ringing',()=>{
  const g=boot();g.game.action('loosen');expect(g.state.tension).toBe(0);
  for(let i=0;i<8;i++)g.game.action('tighten');expect(g.state.tension).toBe(5);
  g.game.action('ring');expect(g.state.misses).toBe(1);
});
test('restart resets score, tuning progress, misses and timer',()=>{
  const g=boot();for(const a of ['tighten','tighten','tighten','ring','ring'])g.game.action(a);
  g.game.action('restart');
  expect(g.state.score).toBe(0);expect(g.state.round).toBe(0);expect(g.state.tension).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.timer).toBe(100);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished workshop',()=>{
  const g=boot();g.game.update(101);expect(g.result().won).toBe(false);
});
test('compact Android touchscreen tunes all three chimes with real button taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Chime Tuner');
  await page.getByRole('button',{name:'Play Pocket Wind Chime Tuner',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Wind Chime Tuner');
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const name of ['TIGHTEN','TIGHTEN','TIGHTEN','RING CHIME','LOOSEN','RING CHIME','TIGHTEN','RING CHIME'])await tap(name);
  await expect(page.locator('#score')).toHaveText('60');
});
