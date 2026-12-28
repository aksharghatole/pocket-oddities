import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-bird-banding-station.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, controls = [], outcome = null;
  const state = { score:0, elapsed:0, ended:false };
  const api = {
    state, colors:{}, art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){ controls=rows; }, addScore(n=1){ state.score+=n; }, beep(){},
    finish(won,message){ if(state.ended)return; state.ended=true; outcome={won,message}; }
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api); game.init();
  return {metadata,game,state,controls,outcome:()=>outcome};
}
test('registers a bird banding puzzle with four thumb controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Bird Banding Station','puzzle']);
  expect(g.controls.map(x=>x[1])).toEqual(['band-23','band-28','band-32','restart']);
});
test('fits all three sample gauges for exactly 60 points',()=>{
  const g=boot();
  g.game.action('band-23'); g.game.action('band-28'); g.game.action('band-32');
  expect(g.state.sample).toBe(3); expect(g.state.score).toBe(60); expect(g.outcome()?.won).toBe(true);
});
test('rejects a band that is too small or too loose without advancing',()=>{
  const a=boot(); a.game.action('band-23'); a.game.action('band-23');
  expect(a.state.errors).toBe(1); expect(a.state.sample).toBe(1);
  const b=boot(); b.game.action('band-32');
  expect(b.state.errors).toBe(1); expect(b.state.sample).toBe(0);
});
test('three unsafe band choices end the session',()=>{
  const g=boot(); g.game.action('band-23'); g.game.action('band-23'); g.game.action('band-23'); g.game.action('band-23');
  expect(g.state.errors).toBe(3); expect(g.outcome()?.won).toBe(false);
});
test('restart restores first sample, zero score and full timer',()=>{
  const g=boot(); g.game.action('band-23'); g.game.action('band-28'); g.game.action('restart');
  expect(g.state.sample).toBe(0); expect(g.state.errors).toBe(0); expect(g.state.score).toBe(0);
  expect(g.state.remaining).toBe(105); expect(g.state.t).toBe(105); expect(g.state.ended).toBe(false);
});
test('timeout ends the unfinished field session and later actions are ignored',()=>{
  const g=boot(); g.game.update(106);
  expect(g.outcome()?.won).toBe(false); expect(g.state.remaining).toBe(0);
  g.game.action('band-23'); expect(g.state.sample).toBe(0);
});
test('compact Android touchscreen fits all three sample bands with real taps',async({page})=>{
  await page.setViewportSize({width:320,height:680}); await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bird Banding Station');
  await page.getByRole('button',{name:'Play Pocket Bird Banding Station',exact:true}).tap();
  await page.getByRole('button',{name:'BAND 2.3 mm',exact:true}).tap();
  await page.getByRole('button',{name:'BAND 2.8 mm',exact:true}).tap();
  await page.getByRole('button',{name:'BAND 3.2 mm',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
