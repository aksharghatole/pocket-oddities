import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-snowpack-analyst.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let result;const buttons=[];
 const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{state,game,buttons,get result(){return result;}};
}
function solve(g,depth,taps,route){
 while(g.state.depth<depth)g.game.action('depth-up');
 while(g.state.taps<taps)g.game.action('taps-up');
 while(g.state.route!==route)g.game.action('route-next');
 g.game.action('assess');
}
assert.equal(metadata[0],'Pocket Snowpack Analyst');assert.equal(metadata[1],'strategy');
{
 const g=setup();assert.equal(g.state.remaining,105);assert.equal(g.buttons.length,7);
 solve(g,3,3,0);solve(g,4,1,1);solve(g,2,2,2);
 assert.equal(g.result.won,true);assert.equal(g.state.score,60);assert.equal(g.state.caseIndex,3);
}
{
 const g=setup();g.game.action('depth-down');g.game.action('taps-down');g.game.action('route-next');
 assert.equal(g.state.depth,1);assert.equal(g.state.taps,1);assert.equal(g.state.route,1);
 solve(g,1,1,0);solve(g,1,1,0);solve(g,1,1,0);
 assert.equal(g.result.won,false);assert.equal(g.state.mistakes,3);
}
{
 const g=setup();for(let i=0;i<10;i++)g.game.action('depth-up');for(let i=0;i<10;i++)g.game.action('taps-up');
 assert.equal(g.state.depth,4);assert.equal(g.state.taps,3);g.game.timeout();assert.equal(g.result.won,false);
}
{
 const g=setup();solve(g,3,3,0);g.game.action('restart');
 assert.equal(g.state.caseIndex,0);assert.equal(g.state.score,0);assert.equal(g.state.depth,1);
 assert.equal(g.state.remaining,105);assert.equal(g.state.ended,false);
}
console.log('Pocket Snowpack Analyst regression checks passed.');