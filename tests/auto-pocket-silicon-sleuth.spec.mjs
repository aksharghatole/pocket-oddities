import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-silicon-sleuth.js',import.meta.url),'utf8');
const answers=[4,2,6];
function setup(){
  let metadata,factory,result=null;
  const state={score:0,ended:false};
  const api={
    state,
    colors:{mint:'#79efc4',yellow:'#ffe18d',white:'#f7f7ff',pink:'#ff7884',muted:'#9faecc'},
    art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,api,metadata,result:()=>result};
}
function solve(g){for(const index of answers)g.game.action('die-'+index);}
test('registers a nine-die wafer inspection puzzle',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Silicon Sleuth','puzzle']);
  expect(g.api.buttons).toHaveLength(10);
});
test('isolates all three faults for a 60-point pass',()=>{
  const g=setup();solve(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.scan).toBe(3);
  expect(g.state.score).toBe(60);
});
test('a healthy die selection records an error without advancing',()=>{
  const g=setup();g.game.action('die-0');
  expect(g.state.errors).toBe(1);
  expect(g.state.scan).toBe(0);
  expect(g.state.score).toBe(0);
});
test('three incorrect inspections fail the batch',()=>{
  const g=setup();
  for(let i=0;i<3;i++)g.game.action('die-0');
  expect(g.result()?.won).toBe(false);
  expect(g.state.errors).toBe(3);
});
test('restart resets scan, score, errors and time',()=>{
  const g=setup();g.game.action('die-4');g.game.action('restart');
  expect(g.state.scan).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(95);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished wafer inspection',()=>{
  const g=setup();g.game.timeout();
  expect(g.result()?.won).toBe(false);
});
test('elapsed time ends the session and the board can redraw after a win',()=>{
  const g=setup();g.game.update(96);
  expect(g.result()?.won).toBe(false);
  g.game.action('restart');solve(g);g.game.draw();
  expect(g.result()?.won).toBe(true);
});
test('compact Android touchscreen completes all three scans using die buttons',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Silicon Sleuth');
  await page.getByRole('button',{name:'Play Pocket Silicon Sleuth',exact:true}).tap();
  for(const die of ['DIE 5','DIE 3','DIE 7'])await page.getByRole('button',{name:die,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
