import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-wind-tunnel-lab.js',import.meta.url),'utf8');
function setup(){
  let definition,finished=null,score=0,controls=[];
  const state={score:0,elapsed:0,level:1,ended:false,t:105};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},art:{
    base(){},R(){},O(){},S(){},L(){},T(){}
  },controls(value){controls=value;},addScore(n=1){state.score+=n;score+=n;},
  finish(won,message){state.ended=true;finished={won,message};},beep(){}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(meta,factory){definition={meta,factory};}}}});
  const game=definition.factory(api);game.init();
  return {game,state,api,get finished(){return finished;},get score(){return score;},get controls(){return controls;},meta:definition.meta};
}
test('registers one game and exposes five touch controls',()=>{
 const x=setup();assert.equal(x.meta[0],'Pocket Wind Tunnel Lab');assert.equal(x.controls.length,5);
});
test('three exact airfoil configurations earn 60 points and finish',()=>{
 const x=setup(),targets=[[4,1],[7,2],[9,0]];
 for(const [angle,flap] of targets){
  while(x.state.angle>angle)x.game.action('angle-down');
  while(x.state.angle<angle)x.game.action('angle-up');
  while(x.state.flap>flap)x.game.action('flap-down');
  while(x.state.flap<flap)x.game.action('flap-up');
  x.game.action('test');
 }
 assert.equal(x.score,60);assert.equal(x.finished.won,true);
});
test('angle and flap controls stay within their physical setting bounds',()=>{
 const x=setup();for(let i=0;i<30;i++)x.game.action('angle-up');
 for(let i=0;i<30;i++)x.game.action('flap-down');
 assert.equal(x.state.angle,12);assert.equal(x.state.flap,0);
});
test('three incorrect tunnel tests end the session without awarding points',()=>{
 const x=setup();for(let i=0;i<3;i++)x.game.action('test');
 assert.equal(x.finished.won,false);assert.equal(x.score,0);
});
test('timeout ends an unfinished tunnel session',()=>{
 const x=setup();x.game.timeout();assert.equal(x.finished.won,false);
});
test('completed games ignore additional controls',()=>{
 const x=setup();x.state.ended=true;x.game.action('angle-up');assert.equal(x.state.angle,6);
});
