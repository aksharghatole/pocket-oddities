import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-loom-weaver.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
const patterns=[
  [0,0,1,0,0,1,1,0,0,0,1,0],
  [1,0,0,1,0,1,1,0,1,0,0,1],
  [0,1,0,1,1,0,1,0,0,1,0,1]
];
function start(){
  const state={score:0,ended:false};let outcome,buttons=[];
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    helpers:{clamp:(v,min,max)=>Math.max(min,Math.min(max,v))},
    art:{base(){},R(){},T(){},L(){}},controls(value){buttons=value;},
    addScore(value=1){state.score+=value;},beep(){},
    finish(won,message){state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();
  return {game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
function fill(run,pattern){
  pattern.forEach((value,index)=>{
    run.game.action(value===0?'indigo':'ochre');
    const row=Math.floor(index/4),col=index%4;
    run.game.tap(67+col*75,201+row*54);
  });
  run.game.action('weave');
}
assert.equal(metadata[0],'Pocket Loom Weaver');
assert.equal(metadata[1],'puzzle');
{
  const run=start();assert.equal(run.state.t,120);assert.equal(run.buttons().length,4);
  patterns.forEach(pattern=>fill(run,pattern));
  assert.equal(run.outcome.won,true);assert.equal(run.state.score,60);assert.equal(run.state.order,2);
}
{
  const run=start();run.game.action('weave');
  assert.equal(run.state.mistakes,0);
  for(let miss=0;miss<3;miss++){
    for(let i=0;i<12;i++)run.game.tap(67+(i%4)*75,201+Math.floor(i/4)*54);
    run.game.action('weave');
  }
  assert.equal(run.state.mistakes,3);assert.equal(run.outcome.won,false);
}
{
  const run=start();run.game.action('ochre');run.game.tap(67,201);
  run.game.action('undo');assert.equal(run.state.cells[0],-1);
  run.game.action('indigo');run.game.tap(67,201);
  assert.equal(run.state.cells[0],0);
  run.game.timeout();assert.equal(run.outcome.won,false);
}
{
  const run=start();fill(run,patterns[0]);run.game.init();
  assert.equal(run.state.score,0);assert.equal(run.state.order,0);
  assert.equal(run.state.cells.every(value=>value===-1),true);
  assert.equal(run.state.mistakes,0);
}
console.log('Pocket Loom Weaver regression checks passed.');
