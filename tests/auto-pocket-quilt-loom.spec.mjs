import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-quilt-loom.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},controls(v){api.buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();
  return {metadata,state,api,game};
}
const motifs=[
  ['red','gold','red','gold','red','gold','red','gold'],
  ['blue','green','green','blue','green','blue','blue','green'],
  ['gold','red','green','blue','blue','green','red','gold']
];
test('registers one loom game with five touch actions',()=>{
  const r=setup();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Quilt Loom','puzzle']);
  expect(r.api.buttons.map(b=>b[1])).toEqual(['thread-red','thread-blue','thread-gold','thread-green','restart']);
  expect(()=>r.game.draw()).not.toThrow();
});
test('weaves all three panels and awards completion score',()=>{
  const r=setup();
  for(const motif of motifs)for(const thread of motif)r.game.action('thread-'+thread);
  expect(r.state.ended).toBe(true);
  expect(r.api.result.won).toBe(true);
  expect(r.state.score).toBeGreaterThanOrEqual(240);
});
test('wrong thread costs a tangle but does not advance the pick',()=>{
  const r=setup();
  r.game.action('thread-blue');
  expect(r.state.misses).toBe(1);
  expect(r.state.pick).toBe(0);
  r.game.action('thread-red');
  expect(r.state.pick).toBe(1);
});
test('three wrong threads fail the quilt',()=>{
  const r=setup();
  r.game.action('thread-blue');r.game.action('thread-blue');r.game.action('thread-blue');
  expect(r.api.result.won).toBe(false);
});
test('restart resets the full quilt and timeout fails',()=>{
  const r=setup();
  r.game.action('thread-red');r.game.action('restart');
  expect(r.state.panel).toBe(0);expect(r.state.pick).toBe(0);expect(r.state.score).toBe(0);
  r.game.timeout();expect(r.api.result.won).toBe(false);
});
test('compact Android touch controls can weave the first panel',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Quilt Loom');
  await page.getByRole('button',{name:'Play Pocket Quilt Loom',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Quilt Loom');
  const labels={red:'CRIMSON',gold:'OCHRE',blue:'INDIGO',green:'SAGE'};
  for(const thread of motifs[0])await page.getByRole('button',{name:labels[thread],exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('80');
});
