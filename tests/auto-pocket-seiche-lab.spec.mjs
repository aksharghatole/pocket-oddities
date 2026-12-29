import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seiche-lab.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
const sensorX=[58,119,180,241,302];
test('registers the Seiche Lab with restart control and clear instructions',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Seiche Lab','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['restart']);
});
test('maps all three wave modes for exactly 60 points',()=>{
  const g=setup();g.game.tap(119,228);expect(g.state.round).toBe(1);
  g.game.tap(180,228);expect(g.state.round).toBe(2);
  g.game.tap(241,228);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);
});
test('accepts any stationary node in a mode with multiple nodes',()=>{
  const g=setup();g.game.tap(241,228);expect(g.state.round).toBe(1);
});
test('rejects a moving sensor without advancing the mode',()=>{
  const g=setup();g.game.tap(58,228);
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);expect(g.state.ended).toBe(false);
});
test('three incorrect sensor readings end the shift',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.tap(58,228);
  expect(g.state.misses).toBe(3);expect(g.api.result.won).toBe(false);
});
test('ignores taps outside the sensor row and between sensor targets',()=>{
  const g=setup();g.game.tap(119,120);g.game.tap(90,228);
  expect(g.state.round).toBe(0);expect(g.state.misses).toBe(0);
});
test('restart resets mapped modes, misses, score and time',()=>{
  const g=setup();g.game.tap(119,228);g.game.tap(58,228);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.timer).toBe(90);
});
test('timeout ends an unfinished tank shift',()=>{
  const g=setup();g.game.update(90);expect(g.api.result.won).toBe(false);
});
test('compact Android touchscreen maps three nodes with real canvas taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seiche Lab');
  await page.getByRole('button',{name:'Play Pocket Seiche Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Seiche Lab');
  const canvas=page.locator('#arena'),rect=await canvas.boundingBox();
  for(const index of [1,2,3]){
    await page.touchscreen.tap(rect.x+sensorX[index]*rect.width/360,rect.y+228*rect.height/450);
  }
  await expect(page.locator('#score')).toHaveText('60');
});
