import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-gem-cutter.js',import.meta.url),'utf8');
function start(){
  let meta,factory;
  const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f}}};
  vm.runInNewContext(source,{window});
  const state={score:0},api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},panel(){}},colors:{},addScore(n=1){state.score+=n},finish(w,message){state.ended=true;api.result={won:w,message}},beep(){},controls(c){api.buttons=c}};
  const game=factory(api);game.init();return{game,state,api,meta};
}
test('registers the gem cutting game and thumb controls',()=>{
  const{meta,api}=start();expect(meta[0]).toBe('Pocket Gem Cutter');
  expect(api.buttons.map(b=>b[1])).toEqual(['angle-down','angle-up','polish-down','polish-up','cut','restart']);
});
test('cuts all three stones for a perfect score',()=>{
  const{game,state,api}=start();
  game.action('angle-up');game.action('polish-up');game.action('cut');
  expect(state.round).toBe(1);expect(state.score).toBe(20);
  game.action('angle-up');game.action('polish-up');game.action('polish-up');game.action('cut');
  expect(state.round).toBe(2);expect(state.score).toBe(40);
  game.action('angle-up');game.action('cut');
  expect(state.round).toBe(3);expect(state.score).toBe(60);expect(api.result.won).toBe(true);
});
test('rejects an incorrect angle and allows correction',()=>{
  const{game,state}=start();game.action('cut');expect(state.errors).toBe(1);expect(state.round).toBe(0);
  game.action('angle-up');game.action('polish-up');game.action('cut');expect(state.round).toBe(1);
});
test('three damaged cuts end the shift',()=>{
  const{game,state,api}=start();game.action('cut');game.action('cut');game.action('cut');
  expect(state.errors).toBe(3);expect(api.result.won).toBe(false);
});
test('angle and polish controls enforce their bounds',()=>{
  const{game,state}=start();for(let i=0;i<10;i++)game.action('angle-down');
  expect(state.angle).toBe(15);for(let i=0;i<10;i++)game.action('polish-up');
  expect(state.passes).toBe(5);
});
test('restart resets stone, settings, errors and score',()=>{
  const{game,state}=start();game.action('angle-up');game.action('polish-up');game.action('cut');
  game.action('cut');game.action('restart');
  expect(state.round).toBe(0);expect(state.angle).toBe(30);expect(state.passes).toBe(1);
  expect(state.errors).toBe(0);expect(state.score).toBe(0);expect(state.ended).toBe(false);
});
test('timeout ends an unfinished cutting shift',()=>{
  const{game,state,api}=start();game.timeout();expect(state.ended).toBe(true);expect(api.result.won).toBe(false);
});
test('unknown actions and post-finish actions are harmless',()=>{
  const{game,state}=start();game.action('unknown');expect(state.errors).toBe(0);
  game.timeout();game.action('angle-up');expect(state.angle).toBe(30);
});
test('compact Android touchscreen completes all three gem cuts',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Gem Cutter');
  await page.getByRole('button',{name:'Play Pocket Gem Cutter',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Gem Cutter');
  await page.getByRole('button',{name:'ANGLE +5°',exact:true}).tap();
  await page.getByRole('button',{name:'POLISH +1',exact:true}).tap();
  await page.getByRole('button',{name:'CUT GEM',exact:true}).tap();
  await page.getByRole('button',{name:'ANGLE +5°',exact:true}).tap();
  await page.getByRole('button',{name:'POLISH +1',exact:true}).tap();
  await page.getByRole('button',{name:'POLISH +1',exact:true}).tap();
  await page.getByRole('button',{name:'CUT GEM',exact:true}).tap();
  await page.getByRole('button',{name:'ANGLE +5°',exact:true}).tap();
  await page.getByRole('button',{name:'CUT GEM',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
