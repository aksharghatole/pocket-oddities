import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fountain-pen-nibsmith.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,buttons=[];
 const state={score:0,ended:false};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const api={state,art:{base(){},R(){},T(){}},controls(v){buttons=v;},beep(){},finish(won,message){state.ended=true;state.outcome={won,message};}};
 const game=factory(api);game.init();return {game,state,metadata,buttons:()=>buttons};
}
function set(g,key,target,down,up){while(g.state[key]!==target)g.game.action(g.state[key]>target?down:up);}
function tune(g,gap,align,flow){set(g,'gap',gap,'gap-down','gap-up');set(g,'align',align,'align-left','align-right');set(g,'flow',flow,'flow-down','flow-up');g.game.action('test');}
test('registers the nibsmith with eight touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Fountain Pen Nibsmith');assert.equal(g.buttons().length,8);assert.equal(g.state.t,110);});
test('calibrates fine, medium and broad nibs for 60 points',()=>{const g=boot();tune(g,2,0,2);tune(g,4,-1,3);tune(g,6,1,4);assert.equal(g.state.score,60);assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,true);});
test('failed writing test resets current nib and counts a miss',()=>{const g=boot();g.game.action('test');assert.equal(g.state.misses,1);assert.equal(g.state.gap,4);assert.equal(g.state.align,2);assert.equal(g.state.flow,1);assert.equal(g.state.nib,0);});
test('three failed nib tests end the bench session',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('test');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);});
test('gap, alignment and flow controls remain bounded',()=>{const g=boot();for(let i=0;i<20;i++){g.game.action('gap-up');g.game.action('align-left');g.game.action('flow-up');}assert.equal(g.state.gap,8);assert.equal(g.state.align,-3);assert.equal(g.state.flow,6);});
test('reset restores the current nib and timeout ends the session',()=>{const g=boot();g.game.action('gap-down');g.game.action('align-left');g.game.action('flow-up');g.game.action('reset');assert.equal(g.state.gap,4);assert.equal(g.state.align,2);assert.equal(g.state.flow,1);g.game.timeout();assert.equal(g.state.outcome.won,false);});
test('restart through init clears progress and mistakes',()=>{const g=boot();g.game.action('test');g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.nib,0);assert.equal(g.state.misses,0);assert.equal(g.state.gap,4);});
