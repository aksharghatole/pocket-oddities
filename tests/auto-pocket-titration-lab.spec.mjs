import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-titration-lab.js',import.meta.url),'utf8');
const endpoints=[6,9,4];
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],drawn=[];
  const art=Object.fromEntries(['base','R','O','panel','meter'].map(k=>[k,()=>{}]));
  art.T=(...args)=>drawn.push(args);
  const api={state,art,colors:{yellow:'#ff0',white:'#fff'},
    controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,result,buttons,game,drawn};
}
function solve(g,drops){
  for(let i=0;i<drops;i++)g.game.action('drop1');
  g.game.action('test');
}
test('registers the titration puzzle and accessible drop controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Titration Lab','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['undo','drop1','drop3','test','restart']);
});
test('shows sample identity, drop count and live pH',()=>{
  const g=setup();g.game.draw();
  expect(g.drawn.some(x=>x[0]==='RAIN BARREL')).toBe(true);
  expect(g.drawn.some(x=>x[0]==='CURRENT pH  4.12')).toBe(true);
});
test('neutralizes all three samples for exactly 60 points',()=>{
  const g=setup();
  for(const n of endpoints)solve(g,n);
  expect(g.state.sample).toBe(3);expect(g.state.score).toBe(60);
  expect(g.result.value.won).toBe(true);
});
test('rejects an early endpoint and permits drop-by-drop correction',()=>{
  const g=setup();g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.sample).toBe(0);
  solve(g,endpoints[0]);expect(g.state.sample).toBe(1);
});
test('detects an overshot endpoint',()=>{
  const g=setup();for(let i=0;i<7;i++)g.game.action('drop1');
  g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.sample).toBe(0);
  expect(g.state.note).toMatch(/overshot/i);
});
test('three failed tests end the session',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('drop controls enforce zero and sixteen-drop boundaries',()=>{
  const g=setup();g.game.action('undo');expect(g.state.drops).toBe(0);
  for(let i=0;i<8;i++)g.game.action('drop3');
  expect(g.state.drops).toBe(16);
});
test('restart restores sample, drops, score, misses and timer',()=>{
  const g=setup();solve(g,6);g.game.action('restart');
  expect(g.state.sample).toBe(0);expect(g.state.drops).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);
  expect(g.state.remaining).toBe(105);
});
test('timeout ends an unfinished lab session',()=>{
  const g=setup();for(let i=0;i<420;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('post-finish actions cannot alter the completed session',()=>{
  const g=setup();g.game.timeout();g.game.action('drop1');
  expect(g.state.drops).toBe(0);
});
test('compact Android touchscreen completes all three titrations',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Titration Lab');
  await page.getByRole('button',{name:'Play Pocket Titration Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Titration Lab');
  const one=page.getByRole('button',{name:'+1 DROP',exact:true});
  const testButton=page.getByRole('button',{name:'TEST ENDPOINT',exact:true});
  for(const count of endpoints){
    for(let i=0;i<count;i++)await one.tap();
    await testButton.tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
