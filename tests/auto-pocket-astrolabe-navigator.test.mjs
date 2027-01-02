import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-astrolabe-navigator.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
const targets=[[18,42],[32,58],[47,23]];
function start(){
 const state={score:0,ended:false};let outcome,buttons=[];
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
  art:{base(){},R(){},O(){},S(){},L(){},T(){}},controls(value){buttons=value;},
  addScore(value=1){state.score+=value;},beep(){},
  finish(won,message){state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();
 return{game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
function setDial(run,target){
 const [lat,alt]=target;
 while(run.state.latitude<lat)run.game.action('lat-up');
 while(run.state.latitude>lat)run.game.action('lat-down');
 while(run.state.altitude<alt)run.game.action('alt-up');
 while(run.state.altitude>alt)run.game.action('alt-down');
 run.game.action('fix');
}
assert.equal(metadata[0],'Pocket Astrolabe Navigator');
assert.equal(metadata[1],'puzzle');
{
 const run=start();assert.equal(run.state.t,110);assert.equal(run.buttons().length,5);
 targets.forEach(target=>setDial(run,target));
 assert.equal(run.outcome.won,true);assert.equal(run.state.score,60);assert.equal(run.state.port,2);
}
{
 const run=start();run.game.action('fix');
 assert.equal(run.state.mistakes,1);
 run.game.action('fix');run.game.action('fix');
 assert.equal(run.state.mistakes,3);assert.equal(run.outcome.won,false);
}
{
 const run=start();
 for(let i=0;i<80;i++)run.game.action('lat-up');
 for(let i=0;i<80;i++)run.game.action('alt-down');
 assert.equal(run.state.latitude,60);assert.equal(run.state.altitude,0);
 run.game.timeout();assert.equal(run.outcome.won,false);
}
{
 const run=start();setDial(run,targets[0]);run.game.init();
 assert.equal(run.state.score,0);assert.equal(run.state.port,0);
 assert.equal(run.state.latitude,30);assert.equal(run.state.altitude,30);
 assert.equal(run.state.mistakes,0);
}
{
 const run=start();run.game.draw();assert.equal(run.state.port,0);
}
console.log('Pocket Astrolabe Navigator regression checks passed.');
