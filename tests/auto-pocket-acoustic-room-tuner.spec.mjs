import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-acoustic-room-tuner.js',import.meta.url),'utf8');
const rooms=[
  {start:[0,3],solution:[2,1]},
  {start:[1,0],solution:[4,2]},
  {start:[5,0],solution:[3,2]}
];
function boot(){
  let factory,metadata,outcome;
  const state={score:0,ended:false},buttons=[];
  const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();return{game,state,buttons,metadata,outcome:()=>outcome};
}
function set(game,from,to){
  for(let i=0;i<Math.abs(to[0]-from[0]);i++)game.action(to[0]>from[0]?'panel-up':'panel-down');
  for(let i=0;i<Math.abs(to[1]-from[1]);i++)game.action(to[1]>from[1]?'trap-up':'trap-down');
  game.action('test');
}
test('registers three room briefs and six touch controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Acoustic Room Tuner','strategy']);
  expect(g.buttons.map(x=>x[1])).toEqual(['panel-down','panel-up','trap-down','trap-up','test','restart']);
  expect(()=>g.game.draw()).not.toThrow();
});
test('treats all three rooms and earns exactly 60 points',()=>{
  const g=boot();for(const room of rooms)set(g.game,room.start,room.solution);
  expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('three incorrect acoustic reports end the shift',()=>{
  const g=boot();g.game.action('test');g.game.action('test');g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('panel and bass-trap quantities stay within installation limits',()=>{
  const g=boot();for(let i=0;i<12;i++){g.game.action('panel-down');g.game.action('trap-down');}
  expect(g.state.panels).toBe(0);expect(g.state.traps).toBe(0);
  for(let i=0;i<12;i++){g.game.action('panel-up');g.game.action('trap-up');}
  expect(g.state.panels).toBe(5);expect(g.state.traps).toBe(4);
});
test('restart works after timeout and restores the first room',()=>{
  const g=boot();g.game.update(121);expect(g.outcome()?.won).toBe(false);
  g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.room).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(120);
});
test('completed games ignore adjustments and restart remains available',()=>{
  const g=boot();for(const room of rooms)set(g.game,room.start,room.solution);
  expect(g.outcome()?.won).toBe(true);g.game.action('panel-up');expect(g.state.score).toBe(60);
  g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.score).toBe(0);
});
test('320px Android touchscreen can tune all three rooms and return home',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Acoustic Room Tuner');
  await page.getByRole('button',{name:'Play Pocket Acoustic Room Tuner',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  for(const room of rooms){
    for(let i=0;i<Math.abs(room.solution[0]-room.start[0]);i++)await tap(room.solution[0]>room.start[0]?'PANELS +':'PANELS −');
    for(let i=0;i<Math.abs(room.solution[1]-room.start[1]);i++)await tap(room.solution[1]>room.start[1]?'TRAPS +':'TRAPS −');
    await tap('TEST ROOM');
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
