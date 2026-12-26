import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-apiary-keeper.js',import.meta.url),'utf8');
const targets=[[3,3,1,1],[2,2,3,1],[3,2,1,2]];
function boot(){
  let metadata,factory,result,buttons=[];
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,game,buttons:()=>buttons,result:()=>result};
}
function assign(game,target){const keys=['nurse','forager','fanner','guard'];target.forEach((count,index)=>{for(let i=0;i<count;i++)game.action(keys[index]);});}
test('registers the apiary and exposes large worker-allocation controls',()=>{
  const r=boot();r.game.draw();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Apiary Keeper','strategy']);
  expect(r.buttons().map(x=>x[1])).toEqual(['nurse','forager','fanner','guard','undo','clear','inspect','restart']);
  expect(r.state.remaining).toBe(120);
});
test('balances all three colonies for a 60-point perfect shift',()=>{
  const r=boot();
  targets.forEach(target=>{assign(r.game,target);r.game.action('inspect');});
  expect(r.state.score).toBe(60);expect(r.result().won).toBe(true);
});
test('requires exactly eight workers before inspection and enforces the capacity',()=>{
  const r=boot();for(let i=0;i<8;i++)r.game.action('nurse');
  r.game.action('forager');expect(r.state.alloc.reduce((a,b)=>a+b,0)).toBe(8);
  r.game.action('inspect');expect(r.state.errors).toBe(1);expect(r.state.alloc).toEqual([0,0,0,0]);
});
test('undo and clear return workers to the pool',()=>{
  const r=boot();r.game.action('nurse');r.game.action('forager');r.game.action('undo');
  expect(r.state.alloc).toEqual([1,0,0,0]);r.game.action('clear');expect(r.state.alloc).toEqual([0,0,0,0]);
});
test('three incorrect hive inspections end the shift',()=>{
  const r=boot();for(let i=0;i<3;i++){for(let j=0;j<8;j++)r.game.action('nurse');r.game.action('inspect');}
  expect(r.state.errors).toBe(3);expect(r.result().won).toBe(false);
});
test('restart clears assignments, score, errors and timer',()=>{
  const r=boot();targets.forEach(target=>{assign(r.game,target);r.game.action('inspect');});
  expect(r.state.ended).toBe(true);r.game.action('restart');
  expect(r.state.ended).toBe(false);expect(r.state.round).toBe(0);expect(r.state.alloc).toEqual([0,0,0,0]);expect(r.state.errors).toBe(0);expect(r.state.score).toBe(0);expect(r.state.remaining).toBe(120);
});
test('timeout ends an unfinished apiary shift',()=>{
  const r=boot();r.game.update(121);expect(r.result().won).toBe(false);
});
test('compact Android touchscreen completes all three hive inspections',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Apiary Keeper');
  await page.getByRole('button',{name:'Play Pocket Apiary Keeper',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Apiary Keeper');
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const target of targets){
    for(let i=0;i<target[0];i++)await tap('NURSE +');
    for(let i=0;i<target[1];i++)await tap('FORAGER +');
    for(let i=0;i<target[2];i++)await tap('FANNER +');
    for(let i=0;i<target[3];i++)await tap('GUARD +');
    await tap('INSPECT HIVE');
  }
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
