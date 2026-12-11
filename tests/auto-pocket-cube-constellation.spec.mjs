import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cube-constellation.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,T:noop,panel:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
test('registers a five-by-five die maze and four mobile roll controls',()=>{
  const run=create();expect(run.metadata[0]).toBe('Pocket Cube Constellation');
  expect(run.controls.map(control=>control[1])).toEqual(['north','south','west','east']);
});
test('rolls through all three stars with the required top faces',()=>{
  const run=create();
  for(const direction of ['north','north','east','east','east','east','north','north'])run.game.action(direction);
  expect(run.state.nextStar).toBe(3);expect(run.state.faces.top).toBe(1);
  expect(run.state.score).toBe(60);expect(run.result.won).toBe(true);
});
test('wrong top face leaves a star unclaimed and rocks stop movement',()=>{
  const run=create();run.state.row=2;run.state.col=1;run.state.faces.bottom=2;run.game.action('west');
  expect(run.state.nextStar).toBe(0);expect(run.state.note).toContain('needs face 6');
  run.game.action('west');expect(run.state.col).toBe(0);expect(run.state.note).toContain('blocks');
  const timed=create();timed.game.update(80);expect(timed.result.won).toBe(false);
});
test('Android touch buttons complete the route and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cube Constellation');
  await page.getByRole('button',{name:'Play Pocket Cube Constellation',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Cube Constellation');
  for(const button of ['↑','↑','→','→','→','→','↑','↑'])await page.getByRole('button',{name:button,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
});
