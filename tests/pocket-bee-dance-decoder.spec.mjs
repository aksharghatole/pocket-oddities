import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bee-dance-decoder.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,texts:[],art:{base(){},R(){},O(){},L(){},T(text){api.texts.push(String(text));}},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{game,state,api,metadata};
}
function setBearing(g,target){while(g.state.bearing!==target)g.game.action('right');}
function setDistance(g,target){while(g.state.distance<target)g.game.action('far');while(g.state.distance>target)g.game.action('near');}
const solutions=[{bearing:2,distance:2},{bearing:5,distance:4},{bearing:6,distance:1},{bearing:3,distance:3},{bearing:7,distance:2}];
test('registers the bee-dance game with large directional and range controls',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Bee Dance Decoder');
  expect(g.api.buttons.map(x=>x[1])).toEqual(['left','right','near','far','dispatch','restart']);
});
test('shows the actual waggle pulse count as the flight range clue',()=>{
  const g=boot();g.game.draw();expect(g.api.texts).toContain('WAGGLE PULSES  2');
});
test('decodes all five scout dances and completes the hive map',()=>{
  const g=boot();
  for(const solution of solutions){setBearing(g,solution.bearing);setDistance(g,solution.distance);g.game.action('dispatch');}
  expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(200);expect(g.state.flight).toBe(5);
});
test('a wrong bearing or range loses one flight but does not advance',()=>{
  const g=boot();g.game.action('dispatch');
  expect(g.state.misses).toBe(1);expect(g.state.flight).toBe(0);expect(g.state.score).toBe(0);
});
test('three missed flights end the session',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('dispatch');
  expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('compass wraps in both directions and range stays between one and four',()=>{
  const g=boot();g.game.action('left');expect(g.state.bearing).toBe(7);
  g.game.action('right');expect(g.state.bearing).toBe(0);
  for(let i=0;i<8;i++)g.game.action('near');expect(g.state.distance).toBe(1);
  for(let i=0;i<8;i++)g.game.action('far');expect(g.state.distance).toBe(4);
});
test('restart restores the first dance, compass, range and score',()=>{
  const g=boot();setBearing(g,2);setDistance(g,2);g.game.action('dispatch');g.game.action('restart');
  expect(g.state.flight).toBe(0);expect(g.state.bearing).toBe(0);expect(g.state.distance).toBe(1);
  expect(g.state.misses).toBe(0);expect(g.state.score).toBe(0);expect(g.state.timer).toBe(100);
});
test('timer expiry fails an unfinished foraging map',()=>{
  const g=boot();g.game.update(101);expect(g.api.result.won).toBe(false);expect(g.state.timer).toBe(0);
});
test('compact Android touchscreen can decode and dispatch the first dance',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bee Dance Decoder');
  await page.getByRole('button',{name:'Play Pocket Bee Dance Decoder',exact:true}).tap();
  await page.getByRole('button',{name:'TURN RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'TURN RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'FARTHER',exact:true}).tap();
  await page.getByRole('button',{name:'DISPATCH',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Bee Dance Decoder');
  await expect(page.locator('#game-controls')).toContainText('DISPATCH');
});