import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-crossword-courier.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window},{timeout:1000});
function setup(){
 const state={score:0,ended:false};let result;
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{state,api,game,get result(){return result;}};
}
assert.equal(metadata[0],'Pocket Crossword Courier');
assert.equal(metadata[1],'puzzle');
{
 const g=setup();g.game.draw();assert.equal(g.state.t,90);assert.equal(g.api.buttons.length,2);assert.equal(g.api.buttons[0][1],'check');assert.equal(g.api.buttons[1][1],'reset');
 const points=[[113,196],[157,196],[201,196],[157,240],[157,284],[201,284],[245,284]];
 for(const [x,y] of points)g.game.tap(x,y);
 g.game.action('check');assert.equal(g.result.won,true);assert.equal(g.state.score,70);
}
{
 const g=setup();g.game.action('check');g.game.action('check');g.game.action('check');
 assert.equal(g.state.mistakes,3);assert.equal(g.result.won,false);
}
{
 const g=setup();g.game.tap(113,196);assert.equal(g.state.picks[0],1);
 g.game.action('reset');assert.equal(g.state.picks[0],0);
 g.game.timeout();assert.equal(g.result.won,false);
}
console.log('Pocket Crossword Courier regression checks passed.');
