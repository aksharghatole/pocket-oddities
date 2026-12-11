import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-town-council.js',import.meta.url),'utf8');
function create(){
  let metadata, factory, controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={};
  const noop=()=>{};
  const api={state,colors:{white:'#fff',mint:'#0f0',blue:'#00f',pink:'#f00',yellow:'#ff0',muted:'#aaa'},art:{base:noop,R:noop,O:noop,T:noop,panel:noop,meter:noop},controls(value){controls=value;},beep:noop,addScore(amount=1){state.score+=amount;},finish(won,message){state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();
  return{game,state,result,metadata,controls};
}
test('registers five council crises and three touch policies',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Town Council');
  expect(run.controls.map(button=>button[0])).toEqual(['RELIEF','TAX','WAIT']);
  expect(run.state).toMatchObject({day:0,resources:[5,5,5]});
});
test('balanced policy sequence completes all meetings',()=>{
  const run=create();
  for(const choice of [0,0,1,2,1])run.game.action('policy'+choice);
  expect(run.state).toMatchObject({day:5,resources:[3,4,8],score:50});
  expect(run.result.won).toBe(true);
});
test('bankruptcy ends the meeting and timeout ends the session',()=>{
  const run=create();
  run.game.action('policy0');run.game.action('policy0');run.game.action('policy0');
  expect(run.result.won).toBe(false);
  const timed=create();timed.game.timeout();
  expect(timed.result.message).toContain('ran out of time');
});
test('tap zones select the same policy actions as the touch controls',()=>{
  const run=create();run.game.tap(60,380);
  expect(run.state.day).toBe(1);
  expect(run.state.resources).toEqual([3,7,4]);
});
test('Android touch sequence finishes the town and restarts cleanly',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Town Council');
  await page.getByRole('button',{name:'Play Pocket Town Council',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Town Council');
  for(const button of ['RELIEF','BUY GRAIN','CLOSE','CANCEL','BORROW']){
    await page.getByRole('button',{name:button,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('50');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
