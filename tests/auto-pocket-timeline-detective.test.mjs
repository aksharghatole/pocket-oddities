import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../game-packs/auto-pocket-timeline-detective.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});

const solutions=[
  ['c','a','b','d'],
  ['b','d','a','c'],
  ['c','d','a','b']
];
function start(){
  const state={score:0,elapsed:0,level:1,ended:false};
  let outcome,buttons=[];
  const api={
    state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(value){buttons=value;},addScore(n=1){state.score+=n;},
    beep(){},finish(won,message){state.ended=true;outcome={won,message};}
  };
  const game=factory(api);game.init();
  return {game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
assert.equal(metadata[0],'Pocket Timeline Detective');
assert.equal(metadata[1],'puzzle');
{
  const run=start();
  assert.equal(run.state.t,120);
  assert.equal(run.buttons().length,6);
  solutions.forEach(sequence=>sequence.forEach(clue=>run.game.action(clue)));
  assert.equal(run.outcome.won,true);
  assert.equal(run.state.score,60);
  assert.equal(run.state.caseIndex,2);
}
{
  const run=start();
  run.game.action('a');
  assert.equal(run.state.mistakes,1);
  assert.equal(run.state.order.length,0);
  run.game.action('c');
  run.game.action('undo');
  assert.equal(run.state.order.length,0);
  run.game.action('c');
  run.game.action('a');
  run.game.action('b');
  run.game.action('d');
  assert.equal(run.state.score,20);
  run.game.action('restart');
  assert.equal(run.state.caseIndex,0);
  assert.equal(run.state.score,0);
  assert.equal(run.state.mistakes,0);
}
{
  const run=start();
  run.game.action('a');run.game.action('a');run.game.action('a');
  assert.equal(run.state.mistakes,3);
  assert.equal(run.outcome.won,false);
  run.game.action('c');
  assert.equal(run.state.order.length,0);
}
{
  const run=start();
  run.game.timeout();
  assert.equal(run.outcome.won,false);
  run.game.action('c');
  assert.equal(run.state.order.length,0);
}
{
  const run=start();
  run.game.draw();
  run.game.action('c');
  assert.equal(run.state.order.length,1);
  run.game.draw();
}
console.log('Pocket Timeline Detective regression checks passed.');
