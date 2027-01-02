import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-crystal-growth-lab.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
function setBatch(g,solute,cooling,orientation){
  for(let i=0;i<solute;i++)g.game.action('solute-up');
  for(let i=0;i<cooling;i++)g.game.action('cool-up');
  for(let i=0;i<orientation;i++)g.game.action('rotate');
  g.game.action('grow');
}
test('registers accessible controls and the three unique specimen briefs',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Crystal Growth Lab','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['solute-down','solute-up','cool-down','cool-up','rotate','grow','restart']);
});
test('grows quartz, salt and amethyst specimens for exactly 60 points',()=>{
  const g=setup();setBatch(g,3,2,1);expect(g.state.batch).toBe(1);
  setBatch(g,2,3,0);expect(g.state.batch).toBe(2);
  setBatch(g,4,1,2);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects a cloudy batch and counts a failed growth attempt',()=>{
  const g=setup();g.game.action('grow');
  expect(g.state.misses).toBe(1);expect(g.state.batch).toBe(0);expect(g.state.ended).toBe(false);
});
test('three failed batches end the shift',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('grow');
  expect(g.state.misses).toBe(3);expect(g.api.result.won).toBe(false);
});
test('solute and cooling controls stay bounded and seed rotation wraps',()=>{
  const g=setup();for(let i=0;i<8;i++){g.game.action('solute-up');g.game.action('cool-up');}
  expect(g.state.solute).toBe(5);expect(g.state.cooling).toBe(5);
  for(let i=0;i<5;i++)g.game.action('rotate');expect(g.state.orientation).toBe(1);
  for(let i=0;i<8;i++){g.game.action('solute-down');g.game.action('cool-down');}
  expect(g.state.solute).toBe(0);expect(g.state.cooling).toBe(0);
});
test('restart clears progress, errors and timer',()=>{
  const g=setup();setBatch(g,3,2,1);g.game.action('grow');g.game.action('restart');
  expect(g.state.batch).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);
  expect(g.state.timer).toBe(120);expect(g.state.solute).toBe(0);
});
test('timeout ends an unfinished growth session',()=>{
  const g=setup();g.game.update(120);expect(g.api.result.won).toBe(false);
});
test('compact Android touchscreen completes all three specimens with actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Crystal Growth Lab');
  await page.getByRole('button',{name:'Play Pocket Crystal Growth Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Crystal Growth Lab');
  for(const [solute,cooling,orientation] of [[3,2,1],[2,3,0],[4,1,2]]){
    for(let i=0;i<solute;i++)await page.getByRole('button',{name:'SOLUTE +',exact:true}).tap();
    for(let i=0;i<cooling;i++)await page.getByRole('button',{name:'COOLING +',exact:true}).tap();
    for(let i=0;i<orientation;i++)await page.getByRole('button',{name:'ROTATE SEED ↻',exact:true}).tap();
    await page.getByRole('button',{name:'GROW CRYSTAL',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
