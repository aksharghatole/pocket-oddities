import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-drone-surveyor.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,api,metadata,result:()=>result};
}
const routes=[
 ['north','north','east','east','east','east','north','north'],
 ['north','north','north','north','east','east','east','east'],
 ['north','north','east','east','east','east','north','north']
];
function completeMission(game,index){for(const move of routes[index])game.action(move);}

test('registers a drone navigation game with five touch controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Drone Surveyor');
  expect(g.api.buttons.map(x=>x[0])).toEqual(['NORTH','WEST','EAST','SOUTH','RESTART']);
});
test('delivers all three survey tags with a 60 point score',()=>{
  const g=boot();
  for(let i=0;i<3;i++)completeMission(g.game,i);
  expect(g.result().won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.round).toBe(3);
});
test('no-fly zones block movement and three collisions end the shift',()=>{
  const g=boot();
  g.game.action('north');
  g.game.action('east');
  expect(g.state.x).toBe(0);
  expect(g.state.y).toBe(3);
  expect(g.state.faults).toBe(1);
  g.game.action('east');g.game.action('east');
  expect(g.state.faults).toBe(3);
  expect(g.result().won).toBe(false);
});
test('grid boundaries are enforced without moving the drone',()=>{
  const g=boot();
  g.game.action('south');
  expect(g.state.y).toBe(4);
  expect(g.state.faults).toBe(1);
});
test('battery depletion ends a flight before beacon delivery',()=>{
  const g=boot();
  g.state.battery=1;
  g.game.action('north');
  expect(g.result().won).toBe(false);
});
test('timeout and restart restore a fresh survey',()=>{
  const g=boot();
  g.game.timeout();
  expect(g.result().won).toBe(false);
  g.game.action('restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.battery).toBe(10);
  expect(g.state.faults).toBe(0);
});
test('timer expires from elapsed game time',()=>{
  const g=boot();
  g.game.update(121);
  expect(g.result().won).toBe(false);
  expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three survey routes',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Drone Surveyor');
  await page.getByRole('button',{name:'Play Pocket Drone Surveyor',exact:true}).tap();
  const touchRoutes=[
    ['NORTH','NORTH','EAST','EAST','EAST','EAST','NORTH','NORTH'],
    ['NORTH','NORTH','NORTH','NORTH','EAST','EAST','EAST','EAST'],
    ['NORTH','NORTH','EAST','EAST','EAST','EAST','NORTH','NORTH']
  ];
  for(const route of touchRoutes)for(const name of route)
    await page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Drone Surveyor');
});
