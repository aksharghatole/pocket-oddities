import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-beacon-triangulator.js',import.meta.url),'utf8');
function start(){
  let meta,factory;
  const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f}}};
  vm.runInNewContext(source,{window});
  const state={score:0},api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},panel(){}},colors:{yellow:'#ffe18d',mint:'#79efc4',blue:'#91baff',white:'#fff',muted:'#9faecc'},addScore(n=1){state.score+=n},finish(w,message){api.result={won:w,message}},beep(){},controls(){}};
  const game=factory(api);game.init();return{game,state,api,meta};
}
const targets=[[1,4],[3,3],[2,2]];
function tapCell(game,[col,row]){game.tap(33+col*42+21,106+row*36+18)}
test('three uniquely triangulated beacons complete the search',()=>{
  const{game,state,api,meta}=start();
  expect(meta[0]).toBe('Pocket Beacon Triangulator');
  for(const target of targets){tapCell(game,target);game.action('lock')}
  expect(state.score).toBe(3);
  expect(state.round).toBe(3);
  expect(api.result.won).toBe(true);
});
test('three missed locks end a search without advancing',()=>{
  const{game,state,api}=start();
  for(let i=0;i<3;i++){tapCell(game,[6,6]);game.action('lock')}
  expect(state.misses).toBe(3);
  expect(state.round).toBe(0);
  expect(api.result.won).toBe(false);
});
test('clear and empty lock leave the puzzle playable',()=>{
  const{game,state}=start();
  tapCell(game,[1,4]);game.action('clear');game.action('lock');
  expect(state.selected).toBe(null);
  expect(state.round).toBe(0);
  expect(state.misses).toBe(0);
});
test('compact Android launcher accepts board taps and lock controls',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Beacon Triangulator');
  await page.getByRole('button',{name:'Play Pocket Beacon Triangulator',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Beacon Triangulator');
  const box=await page.locator('#arena').boundingBox();
  await page.touchscreen.tap(box.x+box.width*(96/360),box.y+box.height*(268/450));
  await page.getByRole('button',{name:'LOCK ON',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('1');
});