import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-glaze-chemist.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let result;
 const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
  controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{state,api,game,get result(){return result;}};
}
const recipes=[
 {silica:2,flux:1,alumina:2,temp:2},
 {silica:1,flux:3,alumina:1,temp:3},
 {silica:3,flux:2,alumina:3,temp:1}
];
function setDial(g,key,target){while(g.state[key]!==target)g.game.action(key);}
assert.equal(metadata[0],'Pocket Glaze Chemist');
assert.equal(metadata[1],'strategy');
{
 const g=setup();assert.equal(g.state.t,110);assert.equal(g.api.buttons.length,5);
 for(const recipe of recipes){for(const [key,value] of Object.entries(recipe))setDial(g,key,value);g.game.action('fire');}
 assert.equal(g.result.won,true);assert.equal(g.state.score,60);assert.equal(g.state.order,3);
}
{
 const g=setup();g.game.action('fire');g.game.action('fire');g.game.action('fire');
 assert.equal(g.result.won,false);assert.equal(g.state.mistakes,3);
}
{
 const g=setup();for(let i=0;i<7;i++)g.game.action('silica');
 assert.equal(g.state.silica,3);g.game.update(111);assert.equal(g.result.won,false);
}
{
 const g=setup();setDial(g,'silica',2);setDial(g,'flux',1);setDial(g,'alumina',2);setDial(g,'temp',2);g.game.action('fire');
 g.game.init();assert.equal(g.state.order,0);assert.equal(g.state.score,0);assert.equal(g.state.mistakes,0);assert.equal(g.state.t,110);
}
console.log('Pocket Glaze Chemist regression checks passed.');