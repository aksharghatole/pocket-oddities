import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kettle-keeper.js',import.meta.url),'utf8');
function setup(){
  let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},T(){}},controls(buttons){api.buttons=buttons;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{meta,state,api,game};
}
test('registers and draws the three-cup temperature challenge',()=>{
  const g=setup();g.game.draw();expect(g.meta.slice(0,2)).toEqual(['Pocket Kettle Keeper','puzzle']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['heat','cool','pour','restart']);expect(g.state.temp).toBe(30);
});
test('four heat pulses and a pour complete the first cup',()=>{
  const g=setup();for(let i=0;i<4;i++)g.game.action('heat');expect(g.state.temp).toBe(70);
  g.game.action('pour');expect(g.state.cup).toBe(1);expect(g.state.score).toBe(115);
});
test('cooling and heating remain bounded and a bad pour spends an action',()=>{
  const g=setup();g.game.action('cool');expect(g.state.temp).toBe(20);
  for(let i=0;i<10;i++)g.game.action('heat');expect(g.state.temp).toBe(100);
  g.game.action('pour');expect(g.state.misses).toBe(1);
});
test('three missed pours end the shift and restart restores cup one',()=>{
  const g=setup();g.game.action('pour');g.game.action('pour');g.game.action('pour');
  expect(g.api.result.won).toBe(false);g.game.action('restart');
  expect(g.state.cup).toBe(0);expect(g.state.temp).toBe(30);expect(g.state.ended).toBe(false);
});
test('all three serving temperatures can be completed in sequence',()=>{
  const g=setup();for(let i=0;i<4;i++)g.game.action('heat');g.game.action('pour');
  for(let i=0;i<3;i++)g.game.action('cool');g.game.action('pour');
  for(let i=0;i<4;i++)g.game.action('heat');g.game.action('pour');
  expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(345);
});
test('compact Android touch controls heat and pour the first cup',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kettle Keeper');
  await page.getByRole('button',{name:'Play Pocket Kettle Keeper',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Kettle Keeper');
  for(let i=0;i<4;i++)await page.getByRole('button',{name:/HEAT/i}).tap();
  await page.getByRole('button',{name:'POUR',exact:true}).tap();await expect(page.locator('#score')).toHaveText('115');
});