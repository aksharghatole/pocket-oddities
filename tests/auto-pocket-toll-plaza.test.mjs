import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-toll-plaza.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let outcome;
 const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
  art:Object.fromEntries(['base','R','O','T'].map(k=>[k,()=>{}])),
  controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();return{state,api,game,get outcome(){return outcome;}};
}
const answers=[0,1,2,0,2,1,1,0,2];
assert.equal(metadata[0],'Pocket Toll Plaza');
assert.equal(metadata[1],'strategy');
{
 const g=setup();assert.equal(g.state.t,100);assert.equal(g.api.buttons.length,4);
 answers.forEach(gate=>{g.game.action(['local','express','tall'][gate]);g.game.action('route');});
 assert.equal(g.outcome.won,true);assert.equal(g.state.score,90);assert.equal(g.state.index,9);
}
{
 const g=setup();
 ['tall','local','express'].forEach(gate=>{g.game.action(gate);g.game.action('route');});
 assert.equal(g.state.mistakes,3);assert.equal(g.outcome.won,false);
}
{
 const g=setup();g.game.action('express');g.game.action('local');g.game.action('route');
 assert.equal(g.state.score,0);assert.equal(g.state.mistakes,1);
 g.game.timeout();assert.equal(g.outcome.won,false);
}
{
 const g=setup();g.game.action('local');g.game.action('route');g.game.init();
 assert.equal(g.state.score,0);assert.equal(g.state.index,0);assert.equal(g.state.mistakes,0);assert.equal(g.state.selected,0);
}
console.log('Pocket Toll Plaza regression checks passed.');
