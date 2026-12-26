import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-graft-lab.js',import.meta.url),'utf8');
function boot(){
  let metadata, factory, buttons=[], result=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','T'].map(k=>[k,()=>{}])),colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,result:()=>result};
}
test('registers Pocket Graft Lab and accessible nursery choices',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Graft Lab','puzzle']);
  expect(g.buttons).toHaveLength(10);
});
test('completes all three compatible grafts for 60 points',()=>{
  const g=boot();
  for(const pair of ['graft-apple-m26','graft-pear-quince','graft-lemon-trifoliate'])g.game.action(pair);
  expect(g.result()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.round).toBe(3);
});
test('rejects incompatible rootstock and scion pairings',()=>{
  const g=boot();g.game.action('graft-apple-quince');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
});
test('ends the nursery shift after three incompatible grafts',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('graft-apple-quince');
  expect(g.result()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});
test('restart restores the first order, score and fault count',()=>{
  const g=boot();g.game.action('graft-apple-m26');g.game.action('graft-pear-m26');g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished nursery shift',()=>{
  const g=boot();g.game.update(101);
  expect(g.result()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three grafts',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Graft Lab');
  await page.getByRole('button',{name:'Play Pocket Graft Lab',exact:true}).tap();
  for(const label of ['Honeycrisp × M.26','Conference × Quince A','Meyer lemon × Trifoliate'])await page.getByRole('button',{name:label,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
