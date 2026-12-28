import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-expansion-joint-engineer.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,controls=[],outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){controls=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,game,state,controls,outcome:()=>outcome};
}
function raise(g,count){for(let i=0;i<count;i++)g.game.action('gap-up');}
function lower(g,count){for(let i=0;i<count;i++)g.game.action('gap-down');}
test('registers the bridge engineering puzzle and four touch controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Expansion Joint Engineer','puzzle']);
  expect(g.controls.map(x=>x[1])).toEqual(['gap-down','gap-up','inspect','restart']);
});
test('calculates and approves all three thermal expansion gaps for 60 points',()=>{
  const g=boot();
  raise(g,2);g.game.action('inspect');
  raise(g,10);g.game.action('inspect');
  raise(g,13);g.game.action('inspect');
  expect(g.state.round).toBe(3);
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('rejects a wrong gap and allows a corrected inspection',()=>{
  const g=boot();
  g.game.action('inspect');
  expect(g.state.errors).toBe(1);
  expect(g.state.round).toBe(0);
  raise(g,2);g.game.action('inspect');
  expect(g.state.round).toBe(1);
});
test('three incorrect inspections end the shift',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('inspect');
  expect(g.state.errors).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});
test('joint gap controls remain between 5 and 25 millimetres',()=>{
  const g=boot();
  lower(g,20);expect(g.state.gap).toBe(5);
  raise(g,50);expect(g.state.gap).toBe(25);
});
test('restart restores the opening bridge, gap, timer, score and errors',()=>{
  const g=boot();raise(g,2);g.game.action('inspect');g.game.update(9);g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.gap).toBe(10);
  expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(120);
});
test('timeout ends the shift and blocks later gap changes',()=>{
  const g=boot();g.game.update(121);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('gap-up');
  expect(g.state.gap).toBe(10);
});
test('compact Android touchscreen completes all three bridge inspections',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Expansion Joint Engineer');
  await page.getByRole('button',{name:'Play Pocket Expansion Joint Engineer',exact:true}).tap();
  await page.getByRole('button',{name:'GAP +0.5 mm',exact:true}).tap();
  await page.getByRole('button',{name:'GAP +0.5 mm',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT JOINT',exact:true}).tap();
  for(let i=0;i<10;i++)await page.getByRole('button',{name:'GAP +0.5 mm',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT JOINT',exact:true}).tap();
  for(let i=0;i<13;i++)await page.getByRole('button',{name:'GAP +0.5 mm',exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT JOINT',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
