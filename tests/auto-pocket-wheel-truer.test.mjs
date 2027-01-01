import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-wheel-truer.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(v){buttons=v;},beep(){},finish(won,message){state.ended=true;state.outcome={won,message};}};
  const game=factory(api);game.init();return {game,state,metadata,buttons:()=>buttons};
}
function nextTo(g,index){while(g.state.selected!==index)g.game.action('next');}
function adjust(g,index,delta){nextTo(g,index);for(let i=0;i<Math.abs(delta);i++)g.game.action(delta>0?'tighten':'loosen');}
function trueWheel(g,target){for(let i=0;i<6;i++)adjust(g,i,target[i]-g.state.tensions[i]);g.game.action('test');}
test('registers the wheel truer with six touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Wheel Truer');assert.equal(g.buttons().length,6);assert.equal(g.state.t,120);});
test('trues the commuter, touring and gravel wheels for 60 points',()=>{const g=boot();trueWheel(g,[5,4,6,5,4,6]);trueWheel(g,[6,5,5,6,5,5]);trueWheel(g,[4,6,5,4,6,5]);assert.equal(g.state.score,60);assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,true);});
test('failed spin test resets the current wheel and counts a miss',()=>{const g=boot();g.game.action('test');assert.equal(g.state.misses,1);assert.deepEqual(Array.from(g.state.tensions),[4,4,6,5,5,6]);assert.equal(g.state.wheel,0);});
test('three failed spin tests end the workshop',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('test');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);});
test('spoke tension is bounded between one and eight',()=>{const g=boot();for(let i=0;i<20;i++)g.game.action('tighten');assert.equal(g.state.tensions[0],8);for(let i=0;i<20;i++)g.game.action('loosen');assert.equal(g.state.tensions[0],1);});
test('reset restores current wheel and timeout ends the session',()=>{const g=boot();g.game.action('tighten');g.game.action('next');g.game.action('loosen');g.game.action('reset');assert.deepEqual(Array.from(g.state.tensions),[4,4,6,5,5,6]);assert.equal(g.state.selected,0);g.game.timeout();assert.equal(g.state.outcome.won,false);});
test('restart through init clears progress and mistakes',()=>{const g=boot();g.game.action('test');g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.wheel,0);assert.equal(g.state.misses,0);assert.deepEqual(Array.from(g.state.tensions),[4,4,6,5,5,6]);});
