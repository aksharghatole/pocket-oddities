import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-isotope-clock.js',import.meta.url),'utf8');
const targets=[2,3,1];
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,result:()=>result};
}
function assay(g,target){
  while(g.state.halfLives<target)g.game.action('half-up');
  while(g.state.halfLives>target)g.game.action('half-down');
  g.game.action('assay');
}
test('registers isotope dating controls and initial lab state',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Isotope Clock','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['half-down','half-up','assay','restart']);
  expect(g.state.remaining).toBe(100);
});
test('dates all three samples for a 60 point perfect score',()=>{
  const g=boot();for(const target of targets)assay(g,target);
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.sample).toBe(3);
});
test('rejects a wrong half-life count without advancing',()=>{
  const g=boot();g.game.action('assay');
  expect(g.state.errors).toBe(1);expect(g.state.sample).toBe(0);
  assay(g,2);expect(g.state.sample).toBe(1);
});
test('three incorrect assays end the lab shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('assay');
  expect(g.result().won).toBe(false);expect(g.state.errors).toBe(3);
});
test('half-life count is clamped between zero and six',()=>{
  const g=boot();for(let i=0;i<9;i++)g.game.action('half-up');
  expect(g.state.halfLives).toBe(6);
  for(let i=0;i<9;i++)g.game.action('half-down');
  expect(g.state.halfLives).toBe(0);
});
test('restart resets sample, count, errors, score and timer',()=>{
  const g=boot();assay(g,2);g.game.action('restart');
  expect(g.state.sample).toBe(0);expect(g.state.halfLives).toBe(0);
  expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished lab shift',()=>{
  const g=boot();g.game.update(101);
  expect(g.result().won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three sample assays',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Isotope Clock');
  await page.getByRole('button',{name:'Play Pocket Isotope Clock',exact:true}).tap();
  for(const count of targets){
    for(let i=0;i<count;i++)await page.getByRole('button',{name:'HALF-LIFE +',exact:true}).tap();
    await page.getByRole('button',{name:'ASSAY SAMPLE',exact:true}).tap();
  }
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Isotope Clock');
});
