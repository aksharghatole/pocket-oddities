import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-quiet-block-surveyor.js',import.meta.url),'utf8');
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
test('registers the quiet-block survey with accessible mobile controls',()=>{
  const r=boot();r.game.draw();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Quiet-Block Surveyor','strategy']);
  expect(r.buttons().map(x=>x[1])).toEqual(['choose-barrier','choose-schedule','choose-protect','submit','restart']);
  expect(r.state.t).toBe(100);
});
test('three appropriate plans complete the survey for 60 points',()=>{
  const r=boot();
  r.game.action('choose-barrier');r.game.action('submit');
  r.game.action('choose-schedule');r.game.action('submit');
  r.game.action('choose-protect');r.game.action('submit');
  expect(r.state.score).toBe(60);expect(r.result().won).toBe(true);
});
test('an unsuitable plan records a fault without advancing the block',()=>{
  const r=boot();r.game.action('choose-protect');r.game.action('submit');
  expect(r.state.faults).toBe(1);expect(r.state.index).toBe(0);
  r.game.action('choose-barrier');r.game.action('submit');
  expect(r.state.index).toBe(1);
});
test('three incorrect plans end the survey',()=>{
  const r=boot();
  for(let i=0;i<3;i++){r.game.action('choose-protect');r.game.action('submit');}
  expect(r.state.faults).toBe(3);expect(r.result().won).toBe(false);
});
test('restart clears score, progress, faults and timer',()=>{
  const r=boot();r.game.action('submit');r.game.action('choose-protect');r.game.action('submit');
  r.game.action('restart');
  expect(r.state.index).toBe(0);expect(r.state.faults).toBe(0);expect(r.state.score).toBe(0);
  expect(r.state.t).toBe(100);expect(r.state.ended).toBe(false);
});
test('timeout ends an unfinished neighborhood survey',()=>{
  const r=boot();r.game.update(101);expect(r.result().won).toBe(false);
});
test('compact Android touchscreen completes all three neighborhood blocks',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Quiet-Block Surveyor');
  await page.getByRole('button',{name:'Play Pocket Quiet-Block Surveyor',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Quiet-Block Surveyor');
  await page.getByRole('button',{name:'ROAD BARRIER',exact:true}).tap();
  await page.getByRole('button',{name:'SUBMIT SURVEY',exact:true}).tap();
  await page.getByRole('button',{name:'SHIFT HOURS',exact:true}).tap();
  await page.getByRole('button',{name:'SUBMIT SURVEY',exact:true}).tap();
  await page.getByRole('button',{name:'PROTECT QUIET',exact:true}).tap();
  await page.getByRole('button',{name:'SUBMIT SURVEY',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
