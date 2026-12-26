import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-feed-tuner.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,buttons;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={};
  const noop=()=>{};
  const api={
    state,
    colors:{white:'#fff',mint:'#0f0',blue:'#00f',pink:'#f00',yellow:'#ff0',muted:'#aaa'},
    art:{base:noop,R:noop,T:noop,panel:noop},
    controls(value){buttons=value;},
    beep:noop,
    addScore(amount=1){state.score+=amount;},
    finish(won,message){state.ended=true;result.won=won;result.message=message;}
  };
  const game=factory(api);
  game.init();
  return{game,state,result,metadata,buttons};
}
test('registers the three-meter strategy game with touch-sized levers',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Feed Tuner');
  expect(run.buttons.map(button=>button[0])).toEqual(['ADD CONTEXT','SLOW PILE-ON','UPLIFT VOICES']);
});
test('a balanced context, slow, uplift route wins the five-wave feed',()=>{
  const run=create();
  for(const lever of ['context','slow','uplift','context','uplift'])run.game.action(lever);
  expect(run.state).toMatchObject({wave:5,heat:0,trust:11,reach:4,cleanWaves:5});
  expect(run.state.score).toBe(100);
  expect(run.result).toMatchObject({won:true});
});
test('an imperfect opening can recover, but repeated boosts tip the feed',()=>{
  const run=create();
  run.game.action('slow');
  expect(run.state.misses).toBe(1);
  expect(run.state.wave).toBe(1);
  run.game.action('slow');
  run.game.action('uplift');
  run.game.action('context');
  run.game.action('uplift');
  expect(run.result.won).toBe(true);
  const fail=create();
  fail.game.action('uplift');
  fail.game.action('uplift');
  expect(fail.result.won).toBe(false);
  expect(fail.state.ended).toBe(true);
});
test('canvas levers and timeout are playable without buttons',()=>{
  const run=create();
  run.game.tap(180,270);
  run.game.tap(180,312);
  run.game.tap(180,354);
  expect(run.state.wave).toBe(3);
  const timed=create();
  timed.state.t=0.05;
  timed.game.update(0.1);
  expect(timed.result.won).toBe(false);
  expect(timed.result.message).toContain('spinning');
});
test('Android touch controls tune the feed, finish, fail, and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Feed Tuner');
  await page.getByRole('button',{name:'Play Pocket Feed Tuner',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Feed Tuner');
  await expect(page.locator('#game-controls .control-btn')).toHaveCount(3);
  for(const lever of ['ADD CONTEXT','SLOW PILE-ON','UPLIFT VOICES','ADD CONTEXT','UPLIFT VOICES']){
    await page.getByRole('button',{name:lever,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five waves tuned');
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await page.getByRole('button',{name:'UPLIFT VOICES',exact:true}).tap();
  await page.getByRole('button',{name:'UPLIFT VOICES',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
