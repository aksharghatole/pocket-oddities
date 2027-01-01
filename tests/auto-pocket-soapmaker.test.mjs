import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-soapmaker.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
function start(){
 const state={score:0};let outcome;
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},art:{base(){},R(){},O(){},T(){}},controls(v){api.buttons=v;},beep(){},addScore(n=1){state.score+=n;},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();return{game,state,api,get outcome(){return outcome;}};
}
const recipes=[{oil:2,lye:0,temp:0},{oil:1,lye:2,temp:2},{oil:0,lye:1,temp:1}];
function setTo(g,key,target){while(g.state[key]!==target)g.game.action(key);}
assert.equal(metadata[0],'Pocket Soapmaker');assert.equal(metadata[1],'strategy');
{
 const g=start();assert.equal(g.state.t,100);assert.equal(g.api.buttons.length,4);
 for(const p of recipes){setTo(g,'oil',p.oil);setTo(g,'lye',p.lye);setTo(g,'temp',p.temp);g.game.action('pour');}
 assert.equal(g.outcome.won,true);assert.equal(g.state.score,60);assert.equal(g.state.order,3);
}
{
 const g=start();g.game.action('pour');g.game.action('pour');g.game.action('pour');
 assert.equal(g.outcome.won,false);assert.equal(g.state.mistakes,3);
}
{
 const g=start();for(let i=0;i<8;i++)g.game.action('oil');assert.equal(g.state.oil,2);
 for(let i=0;i<8;i++)g.game.action('lye');assert.equal(g.state.lye,2);
 g.game.timeout();assert.equal(g.outcome.won,false);
}
{
 const g=start();setTo(g,'oil',2);setTo(g,'lye',0);setTo(g,'temp',0);g.game.action('pour');
 g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.order,0);assert.equal(g.state.mistakes,0);
}
console.log('Pocket Soapmaker regression checks passed.');
