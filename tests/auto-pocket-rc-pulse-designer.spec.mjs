import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-rc-pulse-designer.js',import.meta.url),'utf8');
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
function press(g,name){g.game.action(name);}
function setPair(g,r,c){
  while(g.state.resistance<r)press(g,'r-up');
  while(g.state.resistance>r)press(g,'r-down');
  while(g.state.capacitance<c)press(g,'c-up');
  while(g.state.capacitance>c)press(g,'c-down');
  press(g,'measure');
}
test('registers the RC timing puzzle and six accessible touch controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket RC Pulse Designer','puzzle']);
  expect(g.buttons.map(row=>row[1])).toEqual(['r-down','r-up','c-down','c-up','measure','restart']);
  expect(g.state.timer).toBe(120);
});
test('matches all three RC time constants for exactly 60 points',()=>{
  const g=boot();
  setPair(g,2,20);expect(g.state.round).toBe(1);
  setPair(g,4,30);expect(g.state.round).toBe(2);
  setPair(g,8,40);
  expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects incorrect component pairs and ends after three failed measurements',()=>{
  const g=boot();for(let i=0;i<3;i++)press(g,'measure');
  expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
});
test('resistance and capacitance controls respect component limits',()=>{
  const g=boot();
  for(let i=0;i<20;i++)press(g,'r-up');expect(g.state.resistance).toBe(8);
  for(let i=0;i<20;i++)press(g,'r-down');expect(g.state.resistance).toBe(1);
  for(let i=0;i<20;i++)press(g,'c-up');expect(g.state.capacitance).toBe(80);
  for(let i=0;i<20;i++)press(g,'c-down');expect(g.state.capacitance).toBe(10);
});
test('restart restores first circuit, components, score and timer',()=>{
  const g=boot();setPair(g,2,20);press(g,'restart');
  expect(g.state.round).toBe(0);expect(g.state.resistance).toBe(1);expect(g.state.capacitance).toBe(10);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.timer).toBe(120);
});
test('timer expiration ends an unfinished design shift',()=>{
  const g=boot();g.game.update(120);expect(g.result()?.won).toBe(false);
});
test('post-completion component changes cannot alter the score or circuit index',()=>{
  const g=boot();setPair(g,2,20);setPair(g,4,30);setPair(g,8,40);
  press(g,'r-up');expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('completed screen keeps the final relay target visible without invalid values',()=>{
  const g=boot();setPair(g,2,20);setPair(g,4,30);setPair(g,8,40);g.game.draw();
  expect(g.drawn.some(value=>String(value).includes('RELAY DELAY'))).toBe(true);
  expect(g.drawn.some(value=>String(value).includes('TARGET 320 ms'))).toBe(true);
  expect(g.drawn.some(value=>String(value).includes('NaN'))).toBe(false);
});
test('320px Android touchscreen completes all three RC circuits using actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket RC Pulse Designer');
  await page.getByRole('button',{name:'Play Pocket RC Pulse Designer',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  await tap('R +1 kΩ');await tap('C +10 μF');await tap('MEASURE');
  await tap('R +1 kΩ');await tap('R +1 kΩ');await tap('C +10 μF');await tap('MEASURE');
  for(let i=0;i<4;i++)await tap('R +1 kΩ');
  await tap('C +10 μF');await tap('C +10 μF');await tap('MEASURE');
  await expect(page.locator('#score')).toHaveText('60');
});
