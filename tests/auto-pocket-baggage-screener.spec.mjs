import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-baggage-screener.js',import.meta.url),'utf8');
function start(){
  let meta,factory;
  const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f}}};
  vm.runInNewContext(source,{window});
  const state={score:0},api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},panel(){}},colors:{},addScore(n=1){state.score+=n},finish(w,message){state.ended=true;api.result={won:w,message}},beep(){},controls(c){api.buttons=c}};
  const game=factory(api);game.init();return{game,state,api,meta};
}
test('three undeclared objects clear all trays for a perfect score',()=>{
  const{game,state,api,meta}=start();
  expect(meta[0]).toBe('Pocket Baggage Screener');
  game.action('item-2');game.action('item-4');game.action('item-4');
  expect(state.round).toBe(3);expect(state.score).toBe(60);expect(api.result.won).toBe(true);
});
test('declared items are rejected without advancing the tray',()=>{
  const{game,state}=start();
  game.action('item-0');
  expect(state.round).toBe(0);expect(state.errors).toBe(1);
});
test('three incorrect calls end the shift',()=>{
  const{game,state,api}=start();
  game.action('item-0');game.action('item-1');game.action('item-3');
  expect(state.errors).toBe(3);expect(api.result.won).toBe(false);
});
test('restart restores the first tray and clears score and errors',()=>{
  const{game,state}=start();
  game.action('item-2');game.action('item-0');game.action('restart');
  expect(state.round).toBe(0);expect(state.score).toBe(0);expect(state.errors).toBe(0);expect(state.ended).toBe(false);
});
test('timeout ends an unfinished screening shift',()=>{
  const{game,state,api}=start();game.timeout();
  expect(state.ended).toBe(true);expect(api.result.won).toBe(false);
});
test('unknown item actions do not change game state',()=>{
  const{game,state}=start();game.action('item-9');game.action('unknown');
  expect(state.round).toBe(0);expect(state.errors).toBe(0);
});
test('touch controls expose all five scan positions and restart',()=>{
  const{api}=start();
  expect(api.buttons.map(b=>b[0])).toEqual(['ITEM 1','ITEM 2','ITEM 3','ITEM 4','ITEM 5','RESTART']);
});
test('compact Android touchscreen clears all three scanned bags',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Baggage Screener');
  await page.getByRole('button',{name:'Play Pocket Baggage Screener',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Baggage Screener');
  await page.getByRole('button',{name:'ITEM 3',exact:true}).tap();
  await page.getByRole('button',{name:'ITEM 5',exact:true}).tap();
  await page.getByRole('button',{name:'ITEM 5',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
