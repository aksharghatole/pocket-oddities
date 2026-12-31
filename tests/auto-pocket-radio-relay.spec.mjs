import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-radio-relay.js',import.meta.url),'utf8');
function boot(){
  let meta,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    controls(b){api.buttons=b;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){result={won,message};state.ended=true;}};
  const game=factory(api);game.init();return{meta,state,api,game,result:()=>result};
}
function tune(g,frequencySteps,bearingSteps){
  for(let i=0;i<frequencySteps;i++)g.game.action('freq-up');
  for(let i=0;i<Math.abs(bearingSteps);i++)g.game.action(bearingSteps<0?'bearing-left':'bearing-right');
  g.game.action('lock');
}
test('registers receiver controls and draws the first station',()=>{
  const g=boot();g.game.draw();
  expect(g.meta.slice(0,2)).toEqual(['Pocket Radio Relay','puzzle']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['freq-down','freq-up','bearing-left','bearing-right','lock','restart']);
  expect(g.state.frequency).toBe(90);
});
test('recovers all three calibrated broadcasts',()=>{
  const g=boot();tune(g,3,2);tune(g,4,-3);tune(g,5,4);
  expect(g.result().won).toBe(true);expect(g.state.locked).toBe(3);expect(g.state.score).toBeGreaterThanOrEqual(120);g.game.draw();
});
test('enforces adjustment budget and rejects noisy locks',()=>{
  const g=boot();for(let i=0;i<10;i++)g.game.action('freq-down');
  expect(g.state.adjustments).toBe(10);g.game.action('freq-down');expect(g.state.adjustments).toBe(10);
  for(let i=0;i<3;i++)g.game.action('lock');expect(g.result().won).toBe(false);
});
test('restart restores first station and timer',()=>{
  const g=boot();tune(g,3,2);expect(g.state.station).toBe(1);g.game.action('restart');
  expect(g.state.station).toBe(0);expect(g.state.frequency).toBe(90);expect(g.state.errors).toBe(0);expect(g.state.ended).toBe(false);
});
test('compact Android touchscreen tunes and locks all broadcasts',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Radio Relay');
  await page.getByRole('button',{name:'Play Pocket Radio Relay',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Radio Relay');
  for(const [freq,bearing] of [[3,2],[4,-3],[5,4]]){
    for(let i=0;i<freq;i++)await page.getByRole('button',{name:'FREQ +',exact:true}).tap();
    for(let i=0;i<Math.abs(bearing);i++)await page.getByRole('button',{name:bearing<0?'ANTENNA ◀':'ANTENNA ▶',exact:true}).tap();
    await page.getByRole('button',{name:'LOCK SIGNAL',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
