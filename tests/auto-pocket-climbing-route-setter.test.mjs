import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-climbing-route-setter.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let result;
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},art:Object.fromEntries(['base','R','O','S','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{state,api,game,get result(){return result;}};
}
function build(g,route){
 for(const [hold,limb] of route){g.game.action('hold-'+hold);g.game.action(limb==='H'?'hand':'foot');g.game.action('place');}
}
const routes=[[[0,'H'],[2,'F'],[1,'H'],[3,'F']],[[2,'H'],[0,'F'],[3,'H'],[1,'F']],[[1,'H'],[3,'F'],[0,'H'],[2,'F']]];
assert.equal(metadata[0],'Pocket Climbing Route Setter');
assert.equal(metadata[1],'strategy');
{
 const g=setup();assert.equal(g.state.t,120);assert.equal(g.api.buttons.length,9);
 routes.forEach((route,i)=>{build(g,route);g.game.action('test');if(i<2)assert.equal(g.state.routeIndex,i+1);});
 assert.equal(g.result.won,true);assert.equal(g.state.score,60);
}
{
 const g=setup();g.game.action('place');assert.equal(g.state.placed.length,1);
 g.game.action('undo');assert.equal(g.state.placed.length,0);
 for(let i=0;i<3;i++){build(g,[[0,'H'],[0,'H'],[0,'H'],[0,'H']]);g.game.action('test');}
 assert.equal(g.result.won,false);assert.equal(g.state.mistakes,3);
}
{
 const g=setup();g.game.tap(78,225);assert.equal(g.state.selectedHold,0);
 g.game.timeout();assert.equal(g.result.won,false);
}
console.log('Pocket Climbing Route Setter regression checks passed.');
