import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-textile-dye-vat.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
const targets=[[4,1,0,3],[0,5,1,2],[1,0,5,4]];
function start(){
 const state={score:0,elapsed:0,level:1,ended:false};let outcome,buttons=[];
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
  art:{base(){},R(){},O(){},S(){},L(){},T(){}},
  controls(value){buttons=value;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();
 return{game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
function setValue(run,target){
 const keys=['red','yellow','blue','heat'];
 for(let i=0;i<keys.length;i++){
  const key=keys[i],value=target[i];
  while(run.state[key]<value)run.game.action(key+'-up');
  while(run.state[key]>value)run.game.action(key+'-down');
 }
 run.game.action('dye');
}
assert.equal(metadata[0],'Pocket Textile Dye Vat');
assert.equal(metadata[1],'strategy');
{
 const run=start();assert.equal(run.state.t,115);assert.equal(run.buttons().length,9);
 targets.forEach(target=>setValue(run,target));
 assert.equal(run.outcome.won,true);assert.equal(run.state.score,60);assert.equal(run.state.batch,2);
}
{
 const run=start();run.game.action('dye');assert.equal(run.state.mistakes,1);
 run.game.action('dye');run.game.action('dye');
 assert.equal(run.state.mistakes,3);assert.equal(run.outcome.won,false);
}
{
 const run=start();
 for(let i=0;i<20;i++)run.game.action('red-up');
 for(let i=0;i<20;i++)run.game.action('blue-down');
 for(let i=0;i<20;i++)run.game.action('heat-up');
 assert.equal(run.state.red,5);assert.equal(run.state.blue,0);assert.equal(run.state.heat,5);
 run.game.timeout();assert.equal(run.outcome.won,false);
}
{
 const run=start();setValue(run,targets[0]);run.game.init();
 assert.equal(run.state.score,0);assert.equal(run.state.batch,0);
 assert.equal(run.state.red,2);assert.equal(run.state.yellow,2);
 assert.equal(run.state.blue,2);assert.equal(run.state.heat,3);
 assert.equal(run.state.mistakes,0);
}
{
 const run=start();run.game.draw();assert.equal(run.state.batch,0);
 run.game.action('dye');assert.equal(run.state.batch,0);
}
console.log('Pocket Textile Dye Vat regression checks passed.');