import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-waggle-dance-decoder.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let outcome;
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
  controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();return{state,api,game,get outcome(){return outcome;}};
}
assert.equal(metadata[0],'Pocket Waggle Dance Decoder');
assert.equal(metadata[1],'puzzle');
{
 const g=setup();assert.equal(g.state.t,110);assert.equal(g.api.buttons.length,4);
 assert.equal(Array.from(g.api.buttons,b=>b[1]).join(','),'direction-prev,direction-next,range,send');
 // Clover: 45° sun + 90° waggle = SE, near.
 for(let i=0;i<3;i++)g.game.action('direction-next');g.game.action('send');
 // Heather: 180° sun - 90° waggle = E, far.
 g.game.action('direction-next');g.game.action('direction-next');g.game.action('range');g.game.action('range');g.game.action('send');
 // Orange: 315° sun + 45° waggle = N, medium.
 g.game.action('range');g.game.action('send');
 assert.equal(g.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.round,3);
}
{
 const g=setup();g.game.action('send');g.game.action('send');g.game.action('send');
 assert.equal(g.outcome?.won,false);assert.equal(g.state.mistakes,3);
}
{
 const g=setup();for(let i=0;i<9;i++)g.game.action('direction-prev');
 assert.equal(g.state.direction,7);g.game.action('range');g.game.action('range');g.game.action('range');
 assert.equal(g.state.range,0);
}
{
 const g=setup();g.game.update(111);assert.equal(g.outcome?.won,false);
}
{
 const g=setup();g.game.action('direction-next');g.game.action('range');g.game.action('send');
 g.game.init();assert.equal(g.state.round,0);assert.equal(g.state.score,0);assert.equal(g.state.mistakes,0);
 assert.equal(g.state.direction,0);assert.equal(g.state.range,0);assert.equal(g.state.t,110);
}
console.log('Pocket Waggle Dance Decoder regression checks passed.');
