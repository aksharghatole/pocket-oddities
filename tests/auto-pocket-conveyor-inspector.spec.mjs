import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-conveyor-inspector.js',import.meta.url),'utf8');
function createGame(){
  let metadata,factory;
  const window={PocketOddities:{register(meta,make){metadata=meta;factory=make;}}};
  vm.runInNewContext(source,{window,Math},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',red:'#f00',muted:'#aaa'},controls(buttons){api.buttons=buttons;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers a three-shift parcel inspection reflex game',()=>{
  const r=createGame();
  expect(r.metadata.slice(0,3)).toEqual(['Pocket Conveyor Inspector','reflex','📦']);
  expect(r.state.t).toBe(45);
  expect(r.state.items[0].bad).toBe(true);
  expect(r.api.buttons).toEqual([['RESTART','restart',false]]);
  expect(()=>r.game.draw()).not.toThrow();
});
test('tapping a cracked parcel repairs it and scores',()=>{
  const r=createGame();r.state.items[0].x=180;
  r.game.tap(180,188);
  expect(r.state.repairs).toBe(1);expect(r.state.score).toBe(10);
  expect(r.state.items).toHaveLength(0);expect(r.state.lives).toBe(3);
});
test('tapping a clean parcel costs a chance',()=>{
  const r=createGame();r.state.items[0].bad=false;r.state.items[0].x=180;
  r.game.tap(180,188);
  expect(r.state.lives).toBe(2);expect(r.state.score).toBe(0);
});
test('three missed defects end the inspection',()=>{
  const r=createGame();
  for(let i=0;i<3;i++){r.state.items=[{x:0,y:188,bad:true,speed:200}];r.state.spawned=6;r.game.update(.2);}
  expect(r.state.lives).toBe(0);expect(r.api.result.won).toBe(false);
});
test('three cleared shifts complete the game and restart resets the line',()=>{
  const r=createGame();
  for(let shift=1;shift<=3;shift++){
    r.state.shift=shift;r.state.spawned=6;r.state.items=[];
    r.game.update(.01);
  }
  expect(r.api.result.won).toBe(true);
  r.game.action('restart');
  expect(r.state.shift).toBe(1);expect(r.state.repairs).toBe(0);expect(r.state.items).toHaveLength(1);
});
test('compact Android touch catches the first cracked parcel on the moving belt',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Conveyor Inspector');
  await page.getByRole('button',{name:'Play Pocket Conveyor Inspector',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Conveyor Inspector');
  const canvas=page.locator('#arena');
  await canvas.evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.waitForTimeout(1100);
  const box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*222/360,y:box.height*188/450}});
  await expect(page.locator('#score')).toHaveText('10',{timeout:4000});
  await expect(page.locator('#game-description')).toContainText('cracked packages');
});