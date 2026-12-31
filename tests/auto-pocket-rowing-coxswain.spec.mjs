import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-rowing-coxswain.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(w){if(state.ended)return;result=w;state.ended=true;}});
  game.init();return {game,state,metadata,result:()=>result};
}
function clearThreeGates(r){
  r.game.action('rate-up');r.game.action('rate-up');r.game.action('steer-left');r.game.action('pull');
  r.game.action('rate-up');r.game.action('rate-up');r.game.action('steer-right');r.game.action('pull');
  r.game.action('rate-down');r.game.action('steer-right');r.game.action('pull');
}

test('registers one strategy game with five touch controls',()=>{
  const r=boot();
  expect(r.metadata[0]).toBe('Pocket Rowing Coxswain');
  expect(r.metadata[1]).toBe('strategy');
  expect(r.state.t).toBe(105);
  expect(r.state.rate).toBe(20);
  expect(r.state.lane).toBe(1);
});

test('matches all three cadence and river-gate calls for 60 points',()=>{
  const r=boot();clearThreeGates(r);
  expect(r.result()).toBe(true);
  expect(r.state.gate).toBe(3);
  expect(r.state.score).toBe(60);
});

test('three poor calls end the race and later inputs are ignored',()=>{
  const r=boot();
  r.game.action('pull');r.game.action('pull');r.game.action('pull');
  expect(r.result()).toBe(false);
  expect(r.state.misses).toBe(3);
  const score=r.state.score;r.game.action('rate-up');r.game.action('pull');
  expect(r.state.score).toBe(score);
});

test('cadence and steering controls stay within their limits',()=>{
  const r=boot();
  for(let i=0;i<20;i++)r.game.action('rate-up');
  expect(r.state.rate).toBe(36);
  for(let i=0;i<20;i++)r.game.action('rate-down');
  expect(r.state.rate).toBe(18);
  for(let i=0;i<20;i++)r.game.action('steer-left');
  expect(r.state.lane).toBe(0);
  for(let i=0;i<20;i++)r.game.action('steer-right');
  expect(r.state.lane).toBe(2);
});

test('timeout ends the race and prevents further scoring',()=>{
  const r=boot();r.game.timeout();
  expect(r.result()).toBe(false);
  r.game.action('rate-up');r.game.action('pull');
  expect(r.state.score).toBe(0);
});

test('Android touchscreen completes the three-gate rowing course',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rowing Coxswain');
  await page.getByRole('button',{name:'Play Pocket Rowing Coxswain',exact:true}).tap();
  await page.getByRole('button',{name:'RATE UP',exact:true}).tap();
  await page.getByRole('button',{name:'RATE UP',exact:true}).tap();
  await page.getByRole('button',{name:'STEER LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'PULL',exact:true}).tap();
  await page.getByRole('button',{name:'RATE UP',exact:true}).tap();
  await page.getByRole('button',{name:'RATE UP',exact:true}).tap();
  await page.getByRole('button',{name:'STEER RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'PULL',exact:true}).tap();
  await page.getByRole('button',{name:'RATE DOWN',exact:true}).tap();
  await page.getByRole('button',{name:'STEER RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'PULL',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
