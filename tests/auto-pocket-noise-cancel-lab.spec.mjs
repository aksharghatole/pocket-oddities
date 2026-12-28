import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-noise-cancel-lab.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false},buttons=[];
  const api={state,art:Object.fromEntries(['base','R','T','L','O','panel'].map(k=>[k,()=>{}])),
    controls(rows){buttons.splice(0,buttons.length,...rows);},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{metadata,state,buttons,game,outcome:()=>outcome};
}
function solve(g,target){for(let i=1;i<target;i++)g.game.action('amp-up');g.game.action('invert');g.game.action('test');}
test('registers a puzzle with amplitude, phase, test and restart controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Noise-Cancel Lab','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['amp-down','amp-up','invert','test','restart']);
});
test('cancels all three machine tones for exactly 60 points',()=>{
  const g=boot();solve(g,3);solve(g,5);solve(g,2);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('rejects a signal that is not phase-inverted',()=>{
  const g=boot();for(let i=1;i<4;i++)g.game.action('amp-up');g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
});
test('rejects incorrect amplitude after phase inversion and permits correction',()=>{
  const g=boot();g.game.action('invert');g.game.action('test');
  expect(g.state.misses).toBe(1);g.game.action('amp-up');g.game.action('amp-up');g.game.action('test');
  expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);
});
test('three failed cancellation tests end the session',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('amplitude stays between zero and six and phase toggles cleanly',()=>{
  const g=boot();for(let i=0;i<10;i++)g.game.action('amp-up');expect(g.state.amplitude).toBe(6);
  for(let i=0;i<20;i++)g.game.action('amp-down');expect(g.state.amplitude).toBe(0);
  g.game.action('invert');expect(g.state.inverted).toBe(true);
});
test('restart resets tone, amplitude, phase, mistakes, score and timer',()=>{
  const g=boot();solve(g,3);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.amplitude).toBe(1);expect(g.state.inverted).toBe(false);
  expect(g.state.misses).toBe(0);expect(g.state.score).toBe(0);expect(g.state.t).toBe(110);
});
test('timeout ends the test and finished games ignore further input',()=>{
  const g=boot();for(let i=0;i<440;i++)g.game.update(.25);expect(g.outcome()?.won).toBe(false);
  g.game.action('amp-up');expect(g.state.amplitude).toBe(1);
});
test('320px Android touchscreen cancels all three signals by tapping controls',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Noise-Cancel Lab');
  await page.getByRole('button',{name:'Play Pocket Noise-Cancel Lab',exact:true}).tap();
  for(const target of [3,5,2]){
    for(let i=1;i<target;i++)await page.getByRole('button',{name:'AMP +',exact:true}).tap();
    await page.getByRole('button',{name:'FLIP PHASE',exact:true}).tap();
    await page.getByRole('button',{name:'TEST CANCELLATION',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});