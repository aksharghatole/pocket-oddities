import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-heat-exchanger-operator.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],result=null,drawn=[];
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','L','O','T'].map(k=>[k,(...args)=>{if(k==='T')drawn.push(args[0]);}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,game,state,buttons:()=>buttons,result:()=>result,drawn};
}
function setFlow(g,target){
  while(g.state.coldFlow<target)g.game.action('flow-up');
  while(g.state.coldFlow>target)g.game.action('flow-down');
  g.game.action('test');
}
test('registers the exchanger puzzle and four touch controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Heat Exchanger Operator','puzzle']);
  expect(g.buttons().map(x=>x[1])).toEqual(['flow-down','flow-up','test','restart']);
  expect(g.state.timer).toBe(120);
});
test('balances all three exchanger duties for exactly 60 points',()=>{
  const g=boot();setFlow(g,2);expect(g.state.round).toBe(1);
  setFlow(g,1.5);expect(g.state.round).toBe(2);
  setFlow(g,4);
  expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects an incorrect outlet temperature and ends after three failed tests',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
});
test('cold-side flow is clamped to safe operating bounds',()=>{
  const g=boot();for(let i=0;i<30;i++)g.game.action('flow-up');
  expect(g.state.coldFlow).toBe(6);
  for(let i=0;i<30;i++)g.game.action('flow-down');
  expect(g.state.coldFlow).toBe(0.5);
});
test('restart restores the first duty, flow, score, misses and timer',()=>{
  const g=boot();setFlow(g,2);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.coldFlow).toBe(1);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.timer).toBe(120);
});
test('timer expiry ends an unfinished heat-recovery shift',()=>{
  const g=boot();g.game.update(120);expect(g.result()?.won).toBe(false);
});
test('post-completion controls cannot change the certified score or job',()=>{
  const g=boot();setFlow(g,2);setFlow(g,1.5);setFlow(g,4);
  g.game.action('flow-up');
  expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('final screen retains the last exchanger target without invalid values',()=>{
  const g=boot();setFlow(g,2);setFlow(g,1.5);setFlow(g,4);g.game.draw();
  expect(g.drawn.some(v=>String(v).includes('RECOVERY UNIT'))).toBe(true);
  expect(g.drawn.some(v=>String(v).includes('TARGET 35°C'))).toBe(true);
  expect(g.drawn.some(v=>String(v).includes('NaN'))).toBe(false);
});
test('320px Android touchscreen balances all three exchangers using actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Heat Exchanger Operator');
  await page.getByRole('button',{name:'Play Pocket Heat Exchanger Operator',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  await tap('FLOW +0.5');await tap('FLOW +0.5');await tap('TEST EXCHANGER');
  await tap('FLOW +0.5');await tap('TEST EXCHANGER');
  for(let i=0;i<6;i++)await tap('FLOW +0.5');
  await tap('TEST EXCHANGER');
  await expect(page.locator('#score')).toHaveText('60');
});
