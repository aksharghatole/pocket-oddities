import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-waterwheel-millwright.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T','S'].map(k=>[k,()=>{}])),
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game,result:()=>result};
}
function tune(g,flow,gear){
  g.game.action('sluice');g.game.action('sluice');
  while(g.state.flow<flow)g.game.action('flow-up');
  while(g.state.flow>flow)g.game.action('flow-down');
  while(g.state.gear<gear)g.game.action('gear-up');
  while(g.state.gear>gear)g.game.action('gear-down');
  g.game.action('test');
}
test('registers mill controls and initializes a safe first job',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Waterwheel Millwright','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['flow-down','flow-up','gear-down','gear-up','sluice','test','restart']);
  expect(g.state.flow).toBe(1);expect(g.state.gear).toBe(1);expect(g.state.t).toBe(105);
});
test('tunes all three waterwheel jobs for exactly 60 points',()=>{
  const g=boot();
  tune(g,2,3);tune(g,3,2);tune(g,4,1);
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.level).toBe(3);
});
test('unsafe adjustment while sluice is open costs a test',()=>{
  const g=boot();g.game.action('sluice');g.game.action('flow-up');
  expect(g.state.flow).toBe(1);expect(g.state.misses).toBe(1);
});
test('three failed mill tests end the shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.result().won).toBe(false);
});
test('flow and gear remain inside safe operating limits',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action('flow-down');expect(g.state.flow).toBe(1);
  for(let i=0;i<8;i++)g.game.action('gear-down');expect(g.state.gear).toBe(1);
  for(let i=0;i<8;i++)g.game.action('flow-up');expect(g.state.flow).toBe(4);
  for(let i=0;i<8;i++)g.game.action('gear-up');expect(g.state.gear).toBe(4);
});
test('restart resets score, settings, mistakes, stage and timer',()=>{
  const g=boot();tune(g,2,3);g.game.action('test');g.game.action('restart');
  expect(g.state.score).toBe(0);expect(g.state.level).toBe(1);expect(g.state.flow).toBe(1);
  expect(g.state.gear).toBe(1);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(105);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished mill shift',()=>{
  const g=boot();g.game.timeout();expect(g.result().won).toBe(false);
});
test('320px Android touchscreen can tune all three mill jobs',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Waterwheel Millwright');
  await page.getByRole('button',{name:'Play Pocket Waterwheel Millwright',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Waterwheel Millwright');
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const name of ['FLOW +','GEAR +','GEAR +','TEST MILL','FLOW +','GEAR +','FLOW +','TEST MILL','FLOW +','GEAR −','GEAR −','GEAR −','TEST MILL'])await tap(name);
  await expect(page.locator('#score')).toHaveText('60');
});
