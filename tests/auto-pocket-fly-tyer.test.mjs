import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-fly-tyer.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
function start(){
 const state={score:0};let outcome;const api={state,helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},art:{base(){},R(){},O(){},L(){},T(){}},controls(v){api.buttons=v;},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome={won,message};}};
 const game=factory(api);game.init();return{game,state,api,get outcome(){return outcome;}};
}
const recipes=[{hook:2,thread:0,hackle:0,wraps:3},{hook:1,thread:1,hackle:1,wraps:2},{hook:3,thread:2,hackle:2,wraps:4}];
function tie(g,p){while(g.state.hook<p.hook)g.game.action('hook-up');while(g.state.hook>p.hook)g.game.action('hook-down');for(let i=0;i<p.thread;i++)g.game.action('thread-next');for(let i=0;i<p.hackle;i++)g.game.action('hackle-next');for(let i=0;i<p.wraps;i++)g.game.action('wind');g.game.action('finish');}
assert.equal(metadata[0],'Pocket Fly Tyer');assert.equal(metadata[1],'strategy');
{
 const g=start();assert.equal(g.state.t,110);assert.equal(g.api.buttons.length,6);
 recipes.forEach(p=>tie(g,p));assert.equal(g.outcome.won,true);assert.equal(g.state.score,60);assert.equal(g.state.pattern,3);
}
{
 const g=start();g.game.action('finish');assert.equal(g.state.mistakes,1);g.game.action('finish');g.game.action('finish');assert.equal(g.outcome.won,false);
}
{
 const g=start();for(let i=0;i<10;i++)g.game.action('hook-up');assert.equal(g.state.hook,4);for(let i=0;i<6;i++)g.game.action('wind');assert.equal(g.state.wraps,0);assert.equal(g.state.mistakes,1);g.game.timeout();assert.equal(g.outcome.won,false);
}
{
 const g=start();tie(g,recipes[0]);g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.pattern,0);assert.equal(g.state.wraps,0);assert.equal(g.state.mistakes,0);
}
console.log('Pocket Fly Tyer regression checks passed.');
