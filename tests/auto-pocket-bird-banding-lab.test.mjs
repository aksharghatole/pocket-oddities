import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-bird-banding-lab.js',import.meta.url),'utf8');
function setup(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={
    state,art:{base(){},R(){},O(){},L(){},T(){}},
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}
  };
  const game=factory(api);game.init();
  return {game,state,result,metadata,buttons};
}
function act(g,name,count=1){for(let i=0;i<count;i++)g.game.action(name);}
function solve(g){
  act(g,'wing-up',1);act(g,'tarsus-down',1);act(g,'ring-down');act(g,'fit');
  act(g,'wing-down',2);act(g,'tarsus-up');act(g,'ring-up');act(g,'fit');
  act(g,'wing-up',2);act(g,'tarsus-down',2);act(g,'ring-up');act(g,'fit');
}
test('registers a puzzle with eight controls and initializes first specimen',()=>{
  const g=setup();
  assert.equal(g.metadata[0],'Pocket Bird Banding Lab');
  assert.equal(g.metadata[1],'puzzle');
  assert.equal(g.buttons.length,8);
  assert.equal(g.state.t,105);
  assert.equal(g.state.wing,60);
  assert.equal(g.state.tarsus,20);
});
test('fits all three specimens and awards exactly 60 points',()=>{
  const g=setup();solve(g);
  assert.equal(g.result.outcome?.won,true);
  assert.equal(g.state.score,60);
  assert.equal(g.state.round,2);
});
test('a wrong fit adds a fault without advancing the specimen',()=>{
  const g=setup();act(g,'fit');
  assert.equal(g.state.mistakes,1);
  assert.equal(g.state.round,0);
  assert.equal(g.state.score,0);
});
test('three failed inspections end the session and block further scoring',()=>{
  const g=setup();act(g,'fit',3);
  assert.equal(g.result.outcome?.won,false);
  assert.equal(g.state.mistakes,3);
  act(g,'wing-up');act(g,'fit');
  assert.equal(g.state.score,0);
});
test('calipers and ring selection remain inside their physical puzzle bounds',()=>{
  const g=setup();
  act(g,'wing-down',80);act(g,'tarsus-down',80);act(g,'ring-down',8);
  assert.equal(g.state.wing,40);assert.equal(g.state.tarsus,10);assert.equal(g.state.ring,0);
  act(g,'wing-up',100);act(g,'tarsus-up',100);act(g,'ring-up',8);
  assert.equal(g.state.wing,200);assert.equal(g.state.tarsus,60);assert.equal(g.state.ring,2);
});
test('restart restores the first specimen, all measurements, score and timer',()=>{
  const g=setup();act(g,'wing-up');act(g,'fit');act(g,'restart');
  assert.equal(g.state.round,0);assert.equal(g.state.wing,60);
  assert.equal(g.state.tarsus,20);assert.equal(g.state.ring,1);
  assert.equal(g.state.score,0);assert.equal(g.state.mistakes,0);assert.equal(g.state.t,105);
});
test('timeout ends the lab and prevents later input',()=>{
  const g=setup();g.game.update(106);
  assert.equal(g.result.outcome?.won,false);
  act(g,'wing-up');act(g,'fit');
  assert.equal(g.state.score,0);
});
test('drawing is safe before and after completion',()=>{
  const g=setup();assert.doesNotThrow(()=>g.game.draw());
  solve(g);assert.doesNotThrow(()=>g.game.draw());
});
console.log('Pocket Bird Banding Lab regression tests passed.');
