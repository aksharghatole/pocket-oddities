import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-umbrella-courier.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,T:noop,L:noop,panel:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
test('registers a mobile steering game with two directional controls',()=>{
  const run=create();expect(run.metadata[0]).toBe('Pocket Umbrella Courier');
  expect(run.controls.map(control=>control[1])).toEqual(['left','right']);
});
test('catches ten drops for a win and score',()=>{
  const run=create();
  for(let n=0;n<10;n++){run.state.fall=[{kind:'rain',x:run.state.x,y:370,vy:0}];run.game.update(.01);}
  expect(run.state.caught).toBe(10);expect(run.state.score).toBe(100);expect(run.result.won).toBe(true);
});
test('steering, hail, missed-drop limit, and cloud timeout resolve correctly',()=>{
  const run=create();run.game.action('left');expect(run.state.x).toBe(154);
  run.state.x=180;run.state.fall=[{kind:'hail',x:180,y:370,vy:0}];run.game.update(.01);
  expect(run.state.hearts).toBe(2);
  for(let n=0;n<3;n++){run.state.fall=[{kind:'rain',x:10,y:429,vy:2}];run.game.update(.01);}
  expect(run.result.won).toBe(false);expect(run.result.message).toContain('Three drops');
  const timed=create();timed.game.update(45);expect(timed.result.won).toBe(false);
});
test('Android touch controls can launch a run and steer the umbrella',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Umbrella Courier');
  await page.getByRole('button',{name:'Play Pocket Umbrella Courier',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Umbrella Courier');
  await page.getByRole('button',{name:/LEFT/}).tap();
  await page.getByRole('button',{name:/RIGHT/}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
