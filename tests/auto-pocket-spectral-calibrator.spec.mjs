import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-spectral-calibrator.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],result=null,drawn=[];
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,(...args)=>drawn.push({kind:k,args})])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,game,state,buttons:()=>buttons,result:()=>result,drawn};
}
function calibrate(g,zeroSteps,scaleSteps){
  const z=zeroSteps>0?'zero-up':'zero-down';
  const sc=scaleSteps>0?'scale-up':'scale-down';
  for(let i=0;i<Math.abs(zeroSteps);i++)g.game.action(z);
  for(let i=0;i<Math.abs(scaleSteps);i++)g.game.action(sc);
  g.game.action('calibrate');
}
test('registers the spectral calibration puzzle and six touch controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Spectral Calibrator','puzzle']);
  expect(g.buttons().map(x=>x[1])).toEqual(['zero-down','zero-up','scale-down','scale-up','calibrate','restart']);
  expect(g.state.t).toBe(120);
});
test('calibrates all three reference plates for exactly 60 points',()=>{
  const g=boot();calibrate(g,2,2);calibrate(g,-2,-2);calibrate(g,3,1);
  expect(g.state.score).toBe(60);expect(g.result()?.won).toBe(true);
});
test('rejects an incorrect zero/scale calibration',()=>{
  const g=boot();g.game.action('calibrate');
  expect(g.state.misses).toBe(1);expect(g.state.plate).toBe(0);
});
test('three failed calibrations end the session and block adjustments',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('calibrate');
  expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
  const before=g.state.zero;g.game.action('zero-up');expect(g.state.zero).toBe(before);
});
test('zero and scale controls respect their instrument limits',()=>{
  const g=boot();for(let i=0;i<20;i++)g.game.action('zero-up');
  expect(g.state.zero).toBe(30);for(let i=0;i<20;i++)g.game.action('zero-down');
  expect(g.state.zero).toBe(-30);
  for(let i=0;i<20;i++)g.game.action('scale-up');expect(g.state.scale).toBe(1.2);
  for(let i=0;i<20;i++)g.game.action('scale-down');expect(g.state.scale).toBe(0.8);
});
test('restart restores the first plate, score, calibration and timer',()=>{
  const g=boot();calibrate(g,2,2);g.game.action('restart');
  expect(g.state.plate).toBe(0);expect(g.state.zero).toBe(0);expect(g.state.scale).toBe(1);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(120);
});
test('timer expiry ends an unfinished calibration',()=>{
  const g=boot();g.game.update(120);expect(g.result()?.won).toBe(false);
});
test('post-completion actions cannot change score or plate',()=>{
  const g=boot();calibrate(g,2,2);calibrate(g,-2,-2);calibrate(g,3,1);
  g.game.action('zero-up');expect(g.state.score).toBe(60);expect(g.state.plate).toBe(3);
});
test('keeps both observed spectral lines inside the 360px game canvas',()=>{
  const g=boot();g.game.draw();
  const lines=g.drawn.filter(x=>x.kind==='L'&&x.args[0]===x.args[2]);
  expect(lines).toHaveLength(2);
  for(const line of lines)expect(line.args[0]).toBeGreaterThanOrEqual(0);
  for(const line of lines)expect(line.args[0]).toBeLessThanOrEqual(360);
});
test('320px Android touchscreen calibrates all three plates using real taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Spectral Calibrator');
  await page.getByRole('button',{name:'Play Pocket Spectral Calibrator',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const [zero,scale] of [[2,2],[-2,-2],[3,1]]){
    const z=zero>0?'ZERO +':'ZERO −',sc=scale>0?'SCALE +':'SCALE −';
    for(let i=0;i<Math.abs(zero);i++)await tap(z);
    for(let i=0;i<Math.abs(scale);i++)await tap(sc);
    await tap('CALIBRATE');
  }
  await expect(page.locator('#score')).toHaveText('60');
});
