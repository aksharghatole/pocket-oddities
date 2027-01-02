import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../game-packs/auto-pocket-umbrella-repair-bench.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});

const solutions=[
  ['ribs','runner','patch'],
  ['runner','tension','ribs'],
  ['patch','ribs','tension']
];
function start(){
  const state={score:0,elapsed:0,level:1,ended:false};
  let outcome,buttons=[];
  const api={
    state,
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(value){buttons=value;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){state.ended=true;outcome={won,message};}
  };
  const game=factory(api);
  game.init();
  return {game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
assert.equal(metadata[0],'Pocket Umbrella Repair Bench');
assert.equal(metadata[1],'puzzle');
{
  const run=start();
  assert.equal(run.state.t,105);
  assert.equal(run.buttons().length,5);
  solutions.forEach(sequence=>sequence.forEach(tool=>run.game.action(tool)));
  assert.equal(run.outcome.won,true);
  assert.equal(run.state.score,60);
  assert.equal(run.state.ticket,2);
}
{
  const run=start();
  run.game.action('runner');
  assert.equal(run.state.mistakes,1);
  assert.equal(run.state.step,0);
  run.game.action('ribs');
  assert.equal(run.state.step,1);
  run.game.action('restart');
  assert.equal(run.state.ticket,0);
  assert.equal(run.state.step,0);
  assert.equal(run.state.score,0);
  assert.equal(run.state.mistakes,0);
}
{
  const run=start();
  run.game.action('runner');
  run.game.action('runner');
  run.game.action('runner');
  assert.equal(run.state.mistakes,3);
  assert.equal(run.outcome.won,false);
  run.game.action('ribs');
  assert.equal(run.state.step,0);
}
{
  const run=start();
  run.game.timeout();
  assert.equal(run.outcome.won,false);
  run.game.action('ribs');
  assert.equal(run.state.step,0);
}
{
  const run=start();
  run.game.draw();
  run.game.action('ribs');
  assert.equal(run.state.step,1);
  run.game.draw();
}
console.log('Pocket Umbrella Repair Bench regression checks passed.');