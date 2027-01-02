import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-sextant-fixer.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const api={state,art:{base(){},R(){},T(){}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;state.outcome={won,message};},beep(){}};
  const game=factory(api);game.init();return {game,state,metadata,buttons:()=>buttons};
}
const fixes=[[-12,1892], [8,2882], [-10,1690]];
function setDial(g,current,target,down,up){while(current!==target){g.game.action(current>target?down:up);current+=current>target?-2:2;}}
test('registers one sextant game with six touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Sextant Fixer');assert.equal(g.state.t,105);assert.equal(g.buttons().length,6);});
test('horizon corrections and almanac readings complete all three celestial fixes',()=>{
 const g=boot();
 for(const [correction,angle] of fixes){
  setDial(g,g.state.correction,correction,'corr-down','corr-up');
  setDial(g,g.state.angle,angle,'angle-down','angle-up');
  g.game.action('lock');
 }
 assert.equal(g.state.score,60);assert.deepEqual(Array.from(g.state.completed),[true,true,true]);assert.equal(g.state.outcome.won,true);
});
test('an inaccurate correction or angle is rejected without advancing',()=>{const g=boot();g.game.action('lock');assert.equal(g.state.misses,1);assert.equal(g.state.round,0);});
test('three inaccurate fixes end the watch and freeze controls',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('lock');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);const value=g.state.angle;g.game.action('angle-up');assert.equal(g.state.angle,value);});
test('dials are bounded and restart restores the opening sight',()=>{const g=boot();for(let i=0;i<40;i++)g.game.action('corr-up');assert.equal(g.state.correction,30);for(let i=0;i<1000;i++)g.game.action('angle-up');assert.equal(g.state.angle,3600);g.game.action('restart');assert.equal(g.state.round,0);assert.equal(g.state.correction,-8);assert.equal(g.state.angle,1888);assert.equal(g.state.misses,0);});
test('timeout ends an unfinished watch without awarding points',()=>{const g=boot();g.game.timeout();assert.equal(g.state.outcome.won,false);assert.equal(g.state.score,0);});
