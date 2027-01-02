import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-loom-weaver.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
const designs=[
 [[1,0,1,0],[0,1,0,1],[1,1,0,0],[0,0,1,1]],
 [[1,1,0,1],[0,1,1,0],[1,0,0,1],[0,1,0,0]],
 [[0,1,1,0],[1,0,1,1],[1,1,0,0],[0,0,1,1]]
];
function start(){
 const state={score:0,ended:false};let outcome,buttons=[];
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
  art:{base(){},R(){},O(){},L(){},T(){}},controls(value){buttons=value;},
  addScore(value=1){state.score+=value;},beep(){},
  finish(won,message){state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();
 return{game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
function weaveRow(run,row){
 row.forEach((value,index)=>{if(value)run.game.tap(76+index*69,280);});
 run.game.action('weave');
}
assert.equal(metadata[0],'Pocket Loom Weaver');
assert.equal(metadata[1],'puzzle');
{
 const run=start();
 assert.equal(run.state.t,120);
 assert.deepEqual(run.buttons().map(button=>button[1]),['weave','clear','restart']);
 for(const design of designs)for(const row of design)weaveRow(run,row);
 assert.equal(run.outcome.won,true);
 assert.equal(run.state.score,420);
 assert.equal(run.state.level,3);
}
{
 const run=start();
 run.game.action('weave');
 assert.equal(run.state.errors,1);
 assert.deepEqual(Array.from(run.state.picks),[0,0,0,0]);
 for(let miss=1;miss<4;miss++)run.game.action('weave');
 assert.equal(run.state.errors,4);
 assert.equal(run.outcome.won,false);
}
{
 const run=start();
 run.game.tap(76,280);run.game.action('clear');
 assert.deepEqual(Array.from(run.state.picks),[0,0,0,0]);
 weaveRow(run,designs[0][0]);
 run.game.action('restart');
 assert.equal(run.state.level,1);assert.equal(run.state.row,0);
 assert.equal(run.state.score,0);assert.equal(run.state.errors,0);
 assert.deepEqual(Array.from(run.state.picks),[0,0,0,0]);
}
{
 const run=start();run.game.update(121);
 assert.equal(run.state.timer,0);assert.equal(run.outcome.won,false);
}
{
 const run=start();run.game.tap(76,280);run.game.draw();
 assert.equal(run.state.picks[0],1);
}
console.log('Pocket Loom Weaver regression checks passed.');
