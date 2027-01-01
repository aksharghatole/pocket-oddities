import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-acoustic-panel-planner.js',import.meta.url),'utf8');
const rooms=[['foam','fabric'],['fabric','diffuser'],['diffuser','curtain']];
function create(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={outcome:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  return {game:factory(api),state,result,metadata,buttons:()=>buttons};
}
function assign(g,side,material){g.game.action('wall-'+side);g.game.action('material-'+material);}
test('registers eight large controls and solves all three acoustic rooms for 60 points',()=>{
  const g=create();g.game.init();
  assert.equal(g.metadata[0],'Pocket Acoustic Panel Planner');
  assert.equal(g.buttons().length,8);
  for(const [left,right] of rooms){assign(g,'left',left);assign(g,'right',right);g.game.action('test');}
  assert.equal(g.result.outcome.won,true);assert.equal(g.state.score,60);assert.equal(g.state.room,3);
});
test('rejects incomplete room assignments without consuming a failed test',()=>{
  const g=create();g.game.init();assign(g,'left','foam');g.game.action('test');
  assert.equal(g.state.errors,0);assert.equal(g.state.room,0);
});
test('incorrect treatments count toward three failed rooms',()=>{
  const g=create();g.game.init();
  for(let i=0;i<3;i++){assign(g,'left','curtain');assign(g,'right','foam');g.game.action('test');}
  assert.equal(g.state.errors,3);assert.equal(g.result.outcome.won,false);
});
test('restart resets room, score and errors; timeout ends the session',()=>{
  const g=create();g.game.init();assign(g,'left','foam');assign(g,'right','fabric');g.game.action('test');
  assert.equal(g.state.score,20);g.game.action('restart');
  assert.equal(g.state.score,0);assert.equal(g.state.room,0);assert.equal(g.state.errors,0);
  g.game.timeout();assert.equal(g.result.outcome.won,false);
});
test('timer expires and completed sessions ignore further actions',()=>{
  const g=create();g.game.init();g.game.update(121);
  assert.equal(g.result.outcome.won,false);
  g.game.action('restart');for(const [l,r] of rooms){assign(g,'left',l);assign(g,'right',r);g.game.action('test');}
  assert.equal(g.state.score,60);g.game.action('test');assert.equal(g.state.score,60);
});
