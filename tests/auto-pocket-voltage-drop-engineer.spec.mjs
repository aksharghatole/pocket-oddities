import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-voltage-drop-engineer.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,controls=[],outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){controls=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,game,state,controls,outcome:()=>outcome};
}
test('registers the cable-sizing puzzle and six large touch controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Voltage Drop Engineer','puzzle']);
  expect(g.controls.map(c=>c[1])).toEqual(['awg-18','awg-16','awg-14','awg-12','inspect','restart']);
});
test('selects the thinnest safe conductor for all three circuits',()=>{
  const g=boot();
  g.game.action('awg-12');g.game.action('inspect');
  g.game.action('awg-16');g.game.action('inspect');
  g.game.action('awg-18');g.game.action('inspect');
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('rejects an over-limit thin wire and permits a corrected gauge',()=>{
  const g=boot();
  g.game.action('awg-18');g.game.action('inspect');
  expect(g.state.errors).toBe(1);
  expect(g.state.round).toBe(0);
  g.game.action('awg-12');g.game.action('inspect');
  expect(g.state.round).toBe(1);
});
test('three incorrect conductor choices end the shift',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('inspect');
  expect(g.state.errors).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});
test('ignores unsupported gauges and prevents controls after game over',()=>{
  const g=boot();
  g.game.action('awg-10');
  expect(g.state.awg).toBe(18);
  for(let i=0;i<3;i++)g.game.action('inspect');
  g.game.action('awg-12');
  expect(g.state.awg).toBe(18);
});
test('restart restores first job, gauge, score, errors and timer',()=>{
  const g=boot();
  g.game.action('awg-12');g.game.action('inspect');g.game.update(12);g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.awg).toBe(18);
  expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(120);
  expect(g.state.ended).toBe(false);
});
test('timeout ends the run and blocks later gauge changes',()=>{
  const g=boot();g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('awg-12');
  expect(g.state.awg).toBe(18);
});
test('320px Android touchscreen completes all three wire-sizing jobs',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Voltage Drop Engineer');
  await page.getByRole('button',{name:'Play Pocket Voltage Drop Engineer',exact:true}).tap();
  await page.getByRole('button',{name:'AWG 12',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT RUN',exact:true}).tap();
  await page.getByRole('button',{name:'AWG 16',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT RUN',exact:true}).tap();
  await page.getByRole('button',{name:'AWG 18',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT RUN',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});