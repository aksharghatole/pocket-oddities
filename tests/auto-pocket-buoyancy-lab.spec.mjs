import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-buoyancy-lab.js',import.meta.url),'utf8');
const targets=[60,125,110];
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],drawn=[];
  const art=Object.fromEntries(['base','R','O','panel'].map(k=>[k,()=>{}]));
  art.T=(...args)=>drawn.push(args);
  const api={state,art,colors:{yellow:'#ff0',white:'#fff'},
    controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result.value={won,message};}
  };
  const game=factory(api);game.init();
  return{metadata,state,result,buttons,game,drawn};
}
function tune(g,target){
  while(g.state.chamber<target)g.game.action('plus10');
  while(g.state.chamber>target)g.game.action('minus10');
  if(g.state.chamber!==target){
    while(g.state.chamber<target)g.game.action('plus1');
    while(g.state.chamber>target)g.game.action('minus1');
  }
  g.game.action('test');
}
test('registers a buoyancy puzzle with accessible chamber controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Buoyancy Lab','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['minus10','minus1','plus1','plus10','test','restart']);
});
test('shows mass, solid volume and the live density calculation',()=>{
  const g=setup();g.game.draw();
  expect(g.drawn.some(x=>x[0]==='MASS  240 g     SOLID VOLUME  180 mL')).toBe(true);
  expect(g.drawn.some(x=>x[0]==='EST. DENSITY  1.333 g/mL')).toBe(true);
});
test('trims all three capsules to neutral buoyancy for exactly 60 points',()=>{
  const g=setup();
  for(const target of targets)tune(g,target);
  expect(g.state.job).toBe(3);expect(g.state.score).toBe(60);expect(g.result.value.won).toBe(true);
});
test('rejects a dense sinking capsule and permits correction',()=>{
  const g=setup();g.game.action('test');
  expect(g.state.misses).toBe(1);expect(g.state.job).toBe(0);
  tune(g,targets[0]);expect(g.state.job).toBe(1);
});
test('three incorrect buoyancy tests end the session',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('chamber controls are bounded and ignore unknown actions',()=>{
  const g=setup();for(let i=0;i<30;i++)g.game.action('minus10');
  expect(g.state.chamber).toBe(0);
  for(let i=0;i<30;i++)g.game.action('plus10');
  expect(g.state.chamber).toBe(200);
  g.game.action('mystery');expect(g.state.misses).toBe(0);
});
test('restart restores the first capsule, chamber, score, misses and timer',()=>{
  const g=setup();tune(g,targets[0]);g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.chamber).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(105);
});
test('timeout ends an unfinished research session',()=>{
  const g=setup();for(let i=0;i<420;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('unknown and post-finish actions cannot change the capsule',()=>{
  const g=setup();g.game.timeout();g.game.action('plus10');
  expect(g.state.chamber).toBe(0);
});
test('compact Android touchscreen tunes all three capsules with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Buoyancy Lab');
  await page.getByRole('button',{name:'Play Pocket Buoyancy Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Buoyancy Lab');
  const plus10=page.getByRole('button',{name:'+10 mL',exact:true});
  const plus1=page.getByRole('button',{name:'+1 mL',exact:true});
  const testButton=page.getByRole('button',{name:'TEST DENSITY',exact:true});
  for(let i=0;i<6;i++)await plus10.tap();
  await testButton.tap();
  for(let i=0;i<12;i++)await plus10.tap();
  for(let i=0;i<5;i++)await plus1.tap();
  await testButton.tap();
  for(let i=0;i<11;i++)await plus10.tap();
  await testButton.tap();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
