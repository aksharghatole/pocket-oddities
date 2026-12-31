import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-shadow-puppet-stage.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,game,buttons:()=>buttons,outcome:()=>outcome};
}
function solve(game,puppet,facing,height){
  game.action('puppet-'+puppet);game.action('face-'+facing);game.action('height-'+height);game.action('cast');
}
test('registers one shadow-puppet puzzle with large accessible controls',()=>{
  const r=boot();r.game.draw();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Shadow Puppet Stage','puzzle']);
  expect(r.buttons().map(x=>x[1])).toEqual(['puppet-heron','puppet-fish','puppet-fox','face-left','face-right','height-low','height-middle','height-high','cast','restart']);
  expect(r.state.t).toBe(110);
});
test('three correct silhouettes earn 60 points and finish the show',()=>{
  const r=boot();solve(r.game,'heron','left','high');solve(r.game,'fish','right','low');solve(r.game,'fox','left','middle');
  expect(r.state.score).toBe(60);expect(r.state.round).toBe(3);expect(r.outcome().won).toBe(true);
});
test('incorrect cast costs a miss but keeps the current scene repairable',()=>{
  const r=boot();solve(r.game,'heron','right','high');
  expect(r.state.misses).toBe(1);expect(r.state.round).toBe(0);
  solve(r.game,'heron','left','high');
  expect(r.state.round).toBe(1);expect(r.state.score).toBe(20);
});
test('three missed casts end the show and block further input',()=>{
  const r=boot();for(let i=0;i<3;i++)r.game.action('cast');
  expect(r.state.misses).toBe(3);expect(r.outcome().won).toBe(false);
  r.game.action('puppet-fish');expect(r.state.puppet).toBe('heron');
});
test('restart resets progress, settings, misses and timer even after failure',()=>{
  const r=boot();solve(r.game,'heron','left','high');r.game.action('cast');r.game.action('cast');r.game.action('cast');
  expect(r.state.ended).toBe(true);r.game.action('restart');
  expect(r.state.round).toBe(0);expect(r.state.score).toBe(0);expect(r.state.misses).toBe(0);
  expect(r.state.puppet).toBe('heron');expect(r.state.facing).toBe('left');expect(r.state.height).toBe('middle');
  expect(r.state.t).toBe(110);expect(r.state.ended).toBe(false);
});
test('timeout ends an unfinished performance',()=>{
  const r=boot();r.game.update(111);expect(r.outcome().won).toBe(false);expect(r.state.t).toBe(0);
});
test('unknown actions do not mutate the puppet setup',()=>{
  const r=boot();r.game.action('puppet-dragon');r.game.action('height-lunar');r.game.action('unknown');
  expect(r.state.puppet).toBe('heron');expect(r.state.height).toBe('middle');
});
test('320px Android touchscreen completes all three shadow scenes with real taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shadow Puppet Stage');
  await page.getByRole('button',{name:'Play Pocket Shadow Puppet Stage',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Shadow Puppet Stage');
  const tap=(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('HERON');await tap('FACE LEFT');await tap('LAMP HIGH');await tap('CAST SHADOW');
  await tap('FISH');await tap('FACE RIGHT');await tap('LAMP LOW');await tap('CAST SHADOW');
  await tap('FOX');await tap('FACE LEFT');await tap('LAMP MID');await tap('CAST SHADOW');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
