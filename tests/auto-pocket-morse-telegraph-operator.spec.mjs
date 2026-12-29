import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-morse-telegraph-operator.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,outcome;
  const state={score:0,ended:false},buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();return{game,state,buttons,metadata,outcome:()=>outcome};
}
test('registers the telegraph puzzle and accessible answer controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Morse Telegraph Operator','puzzle']);
  expect(g.buttons.map(x=>x[0])).toEqual(['SOS','YES','NO','GO','RESTART']);
  expect(()=>g.game.draw()).not.toThrow();
});
test('decodes all three transmissions for 60 points',()=>{
  const g=boot();
  for(const answer of ['SOS','NOVA','HELP']){
    const i=g.buttons.findIndex(x=>x[0]===answer);
    g.game.action('answer-'+i);
  }
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('three incorrect answers end the shift',()=>{
  const g=boot();
  g.game.action('answer-1');g.game.action('answer-2');g.game.action('answer-3');
  expect(g.state.misses).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});
test('restart restores the first transmission after failure',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('answer-1');
  g.game.action('restart');
  expect(g.state.ended).toBe(false);expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(105);
});
test('timeout ends the shift and restart remains available',()=>{
  const g=boot();g.game.update(106);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('restart');expect(g.state.ended).toBe(false);
});
test('finished game ignores answer taps but supports restart',()=>{
  const g=boot();
  for(const answer of ['SOS','NOVA','HELP'])g.game.action('answer-'+g.buttons.findIndex(x=>x[0]===answer));
  expect(g.state.ended).toBe(true);g.game.action('answer-1');expect(g.state.score).toBe(60);
  g.game.action('restart');expect(g.state.score).toBe(0);expect(g.state.ended).toBe(false);
});
test('320px Android touchscreen decodes every transmission and returns home',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Morse Telegraph Operator');
  await page.getByRole('button',{name:'Play Pocket Morse Telegraph Operator',exact:true}).tap();
  for(const answer of ['SOS','NOVA','HELP'])await page.getByRole('button',{name:answer,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
