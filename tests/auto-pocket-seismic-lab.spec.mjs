import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seismic-lab.js',import.meta.url),'utf8');
const targets=[[3,4,2],[2,5,4],[5,3,3]];
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
function tune(g,target){
  for(const [key,up,down] of [['stiffness','k-up','k-down'],['damping','d-up','d-down'],['mass','m-up','m-down']]){
    while(g.state[key]<target[['stiffness','damping','mass'].indexOf(key)])g.game.action(up);
    while(g.state[key]>target[['stiffness','damping','mass'].indexOf(key)])g.game.action(down);
  }
  g.game.action('test');
}
test('registers the seismic lab and all accessible controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Seismic Lab','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['k-down','k-up','d-down','d-up','m-down','m-up','test','restart']);
});
test('certifies all three buildings for exactly 60 points',()=>{
  const g=setup();for(const target of targets)tune(g,target);
  expect(g.state.job).toBe(3);expect(g.state.score).toBe(60);expect(g.api.result.won).toBe(true);
});
test('incorrect shake tests accumulate faults and end after three',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.state.failures).toBe(3);expect(g.api.result.won).toBe(false);
});
test('settings remain bounded between one and five',()=>{
  const g=setup();for(let i=0;i<8;i++)g.game.action('k-up');for(let i=0;i<8;i++)g.game.action('d-down');
  expect(g.state.stiffness).toBe(5);expect(g.state.damping).toBe(1);
});
test('restart resets settings, score, faults and timer',()=>{
  const g=setup();g.game.action('k-up');g.game.action('test');g.game.update(8);g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.stiffness).toBe(3);expect(g.state.damping).toBe(3);
  expect(g.state.mass).toBe(3);expect(g.state.score).toBe(0);expect(g.state.failures).toBe(0);
  expect(g.state.timer).toBe(105);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished certification shift',()=>{
  const g=setup();g.game.update(105);expect(g.api.result.won).toBe(false);
});
test('unknown actions and drawing are safe',()=>{
  const g=setup();expect(()=>g.game.action('unknown')).not.toThrow();expect(()=>g.game.draw()).not.toThrow();
});
test('compact Android touchscreen completes all three building tests',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seismic Lab');
  await page.getByRole('button',{name:'Play Pocket Seismic Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Seismic Lab');
  const controls={stiffness:['STIFFNESS +','STIFFNESS −'],damping:['DAMPING +','DAMPING −'],mass:['MASS +','MASS −']};
  const sequence=[[3,4,2],[2,5,4],[5,3,3]];
  const current={stiffness:3,damping:3,mass:3};
  for(const target of sequence){
    for(const [key,labels] of Object.entries(controls)){
      while(current[key]<target[['stiffness','damping','mass'].indexOf(key)]){await page.getByRole('button',{name:labels[0],exact:true}).tap();current[key]++;}
      while(current[key]>target[['stiffness','damping','mass'].indexOf(key)]){await page.getByRole('button',{name:labels[1],exact:true}).tap();current[key]--;}
    }
    await page.getByRole('button',{name:'SHAKE TEST',exact:true}).tap();
    if(target!==sequence[2]){current.stiffness=3;current.damping=3;current.mass=3;}
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
