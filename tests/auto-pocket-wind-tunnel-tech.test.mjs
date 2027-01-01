import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-wind-tunnel-tech.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const api={state,art:{base(){},R(){},T(){}},controls(v){buttons=v;},beep(){},finish(won,message){state.ended=true;state.outcome={won,message};}};
  const game=factory(api);game.init();return {game,state,metadata,buttons:()=>buttons};
}
function set(g,key,target,down,up){while(g.state[key]!==target)g.game.action(g.state[key]>target?down:up);}
function calibrate(g,offset,gain){set(g,'offset',offset,'offset-down','offset-up');set(g,'gain',gain,'gain-down','gain-up');g.game.action('test');}
test('registers the wind-tunnel tech with six touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Wind Tunnel Tech');assert.equal(g.buttons().length,6);assert.equal(g.state.t,110);});
test('calibrates crosswind, gust-front and headwind runs for 60 points',()=>{const g=boot();calibrate(g,-4,105);calibrate(g,6,95);calibrate(g,-2,110);assert.equal(g.state.score,60);assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,true);});
test('failed sensor test resets the current run and counts a miss',()=>{const g=boot();g.game.action('test');assert.equal(g.state.misses,1);assert.equal(g.state.offset,0);assert.equal(g.state.gain,100);assert.equal(g.state.run,0);});
test('three failed calibrations end the shift',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('test');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);});
test('offset and gain controls stay within their calibration limits',()=>{const g=boot();for(let i=0;i<40;i++){g.game.action('offset-up');g.game.action('gain-down');}assert.equal(g.state.offset,15);assert.equal(g.state.gain,80);});
test('reset restores current run settings and timeout ends the session',()=>{const g=boot();g.game.action('offset-down');g.game.action('gain-up');g.game.action('reset');assert.equal(g.state.offset,0);assert.equal(g.state.gain,100);g.game.timeout();assert.equal(g.state.outcome.won,false);});
test('restart through init clears progress and mistakes',()=>{const g=boot();g.game.action('test');g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.run,0);assert.equal(g.state.misses,0);assert.equal(g.state.offset,0);assert.equal(g.state.gain,100);});
