import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-wave-interference-lab.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],result=null,drawn=[];
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','L','O','T'].map(k=>[k,(...args)=>{if(k==='T')drawn.push(args[0]);}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,game,state,buttons,result:()=>result,drawn};
}
function tune(g,target){
  while(g.state.phase<target)g.game.action('phase-up');
  while(g.state.phase>target)g.game.action('phase-down');
  g.game.action('measure');
}
test('registers the interference lab with touch-sized phase and measurement controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Wave Interference Lab','puzzle']);
  expect(g.buttons.map(row=>row[1])).toEqual(['phase-down','phase-up','measure','restart']);
  expect(g.state.timer).toBe(105);
});
test('matches constructive, partial and destructive interference for 60 points',()=>{
  const g=boot();
  tune(g,0);expect(g.state.round).toBe(1);
  tune(g,120);expect(g.state.round).toBe(2);
  tune(g,180);
  expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects a mismatched phase and counts three failed measurements',()=>{
  const g=boot();g.game.action('measure');g.game.action('measure');g.game.action('measure');
  expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
});
test('phase adjustment is bounded between zero and 180 degrees',()=>{
  const g=boot();for(let i=0;i<20;i++)g.game.action('phase-up');
  expect(g.state.phase).toBe(180);for(let i=0;i<20;i++)g.game.action('phase-down');
  expect(g.state.phase).toBe(0);
});
test('restart restores first experiment, phase, score and timer',()=>{
  const g=boot();tune(g,0);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.phase).toBe(90);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.timer).toBe(105);
});
test('timer expiration ends an unfinished experiment',()=>{
  const g=boot();g.game.update(105);expect(g.result()?.won).toBe(false);
});
test('post-completion phase controls cannot change score or experiment',()=>{
  const g=boot();tune(g,0);tune(g,120);tune(g,180);
  g.game.action('phase-up');expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('320px Android touchscreen completes all three interference experiments',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wave Interference Lab');
  await page.getByRole('button',{name:'Play Pocket Wave Interference Lab',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  for(let i=0;i<6;i++)await tap('PHASE −15°');
  await tap('MEASURE');
  for(let i=0;i<8;i++)await tap('PHASE +15°');
  await tap('MEASURE');
  for(let i=0;i<4;i++)await tap('PHASE +15°');
  await tap('MEASURE');
  await expect(page.locator('#score')).toHaveText('60');
});

test('completed display remains valid on the final destructive experiment',()=>{
  const g=boot();tune(g,0);tune(g,120);tune(g,180);g.game.draw();
  expect(g.drawn.some(value=>String(value).includes('DESTRUCTIVE'))).toBe(true);
  expect(g.drawn.some(value=>String(value).includes('TARGET 0.00'))).toBe(true);
  expect(g.drawn.some(value=>String(value).includes('NaN'))).toBe(false);
});
