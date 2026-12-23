import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-weather-balloon.js',import.meta.url),'utf8');
function boot(){
  let meta,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    controls(b){api.buttons=b;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){result={won,message};state.ended=true;}};
  const game=factory(api);game.init();return{meta,state,api,game,result:()=>result};
}
test('registers touch-friendly controls and draws the active sampling layer',()=>{
  const g=boot();g.game.draw();
  expect(g.meta.slice(0,2)).toEqual(['Pocket Weather Balloon','strategy']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['climb','descend','sample','restart']);
  expect(g.state.altitude).toBe(18);
});
test('samples all three calibrated atmospheric bands',()=>{
  const g=boot();
  for(const [target,steps] of [[30,3],[56,6],[78,6]]){
    while(g.state.altitude<target)g.game.action('climb');
    while(g.state.altitude>target)g.game.action('descend');
    g.game.action('sample');
  }
  expect(g.result().won).toBe(true);expect(g.state.samples).toBe(3);
  expect(g.state.score).toBeGreaterThan(135);g.game.draw();
});
test('limits adjustments, counts missed samples, and restarts cleanly',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action('climb');
  expect(g.state.adjustments).toBe(8);g.game.action('climb');expect(g.state.adjustments).toBe(8);
  for(let i=0;i<3;i++)g.game.action('sample');
  expect(g.result().won).toBe(false);g.game.action('restart');
  expect(g.state.layer).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.ended).toBe(false);
});
test('compact Android touchscreen completes the three sampling layers',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Weather Balloon');
  await page.getByRole('button',{name:'Play Pocket Weather Balloon',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Weather Balloon');
  for(const [up,down] of [[3,0],[7,0],[5,0]]){
    for(let i=0;i<up;i++)await page.getByRole('button',{name:'CLIMB',exact:true}).tap();
    for(let i=0;i<down;i++)await page.getByRole('button',{name:'DESCEND',exact:true}).tap();
    await page.getByRole('button',{name:'SAMPLE AIR',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
test('wind drift is frame-time scaled instead of jumping once per frame',()=>{const g=boot();const before=g.state.altitude;g.game.update(.016);expect(Math.abs(g.state.altitude-before)).toBeLessThan(.1);});
