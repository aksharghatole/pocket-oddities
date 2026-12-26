import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-vending-mechanic.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,result:()=>result};
}
test('registers a vending repair game with accessible service controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Vending Mechanic');
  expect(g.api.buttons.map(x=>x[0])).toEqual(['REVERSE COIL','RESTOCK','CLEAN SENSOR','CALIBRATE','TEST VEND','RESTART']);
});
test('repairs all three service tickets in order for 60 points',()=>{
  const g=boot();
  g.game.action('reverse');g.game.action('test');
  expect(g.state.job).toBe(1);
  g.game.action('restock');g.game.action('test');
  expect(g.state.job).toBe(2);
  g.game.action('clean');g.game.action('calibrate');g.game.action('test');
  expect(g.result().won).toBe(true);
  expect(g.state.score).toBe(60);
});
test('requires the correct repair order before testing a vend',()=>{
  const g=boot();
  g.game.action('test');
  expect(g.state.errors).toBe(1);
  g.game.action('clean');
  expect(g.state.errors).toBe(2);
  g.game.action('restock');
  expect(g.state.errors).toBe(3);
  expect(g.result().won).toBe(false);
});
test('coin validator requires cleaning before calibration',()=>{
  const g=boot();
  g.game.action('reverse');g.game.action('test');
  g.game.action('restock');g.game.action('test');
  g.game.action('calibrate');
  expect(g.state.step).toBe(0);
  expect(g.state.errors).toBe(1);
  g.game.action('clean');g.game.action('calibrate');g.game.action('test');
  expect(g.result().won).toBe(true);
});
test('restart restores the first service ticket after failure',()=>{
  const g=boot();
  g.game.action('test');g.game.action('test');g.game.action('test');
  g.game.action('restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.job).toBe(0);
  expect(g.state.step).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.score).toBe(0);
});
test('timeout ends the service shift',()=>{
  const g=boot();g.game.update(111);
  expect(g.result().won).toBe(false);
  expect(g.state.remaining).toBe(0);
  const h=boot();h.game.timeout();expect(h.result().won).toBe(false);
});
test('compact Android touchscreen completes all three vending repairs',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Vending Mechanic');
  await page.getByRole('button',{name:'Play Pocket Vending Mechanic',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('REVERSE COIL');await tap('TEST VEND');
  await tap('RESTOCK');await tap('TEST VEND');
  await tap('CLEAN SENSOR');await tap('CALIBRATE');await tap('TEST VEND');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Vending Mechanic');
  await expect(page.locator('#score')).toHaveText('60');
});
