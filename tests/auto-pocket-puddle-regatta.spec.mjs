import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-puddle-regatta.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,T:noop,L:noop,panel:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
test('registers the river steering controls and seven-gate course',()=>{
  const run=create();expect(run.metadata[0]).toBe('Pocket Puddle Regatta');expect(run.controls.map(c=>c[1])).toEqual(['port','hold','starboard']);
  expect(run.state.gate).toBe(0);expect(run.state.lane).toBe(1);
});
test('reads changing currents to clear all seven gates',()=>{
  const run=create();
  for(const move of ['hold','starboard','starboard','port','port','starboard','starboard'])run.game.action(move);
  expect(run.state.gate).toBe(7);expect(run.state.misses).toBe(0);expect(run.state.hits).toBe(7);expect(run.result.won).toBe(true);expect(run.state.score).toBeGreaterThan(0);
});
test('three missed gates and timeout stop the race',()=>{
  const run=create();run.game.action('port');run.game.action('port');run.game.action('port');expect(run.state.misses).toBe(3);expect(run.result.won).toBe(false);
  const timed=create();timed.game.update(55);expect(timed.result.won).toBe(false);
});
test('Android touch flow steers through seven gates and restarts',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Puddle Regatta');
  await page.getByRole('button',{name:'Play Pocket Puddle Regatta',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Puddle Regatta');
  for(const name of ['HOLD','STARBOARD','STARBOARD','PORT','PORT','STARBOARD','STARBOARD'])await page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
});
