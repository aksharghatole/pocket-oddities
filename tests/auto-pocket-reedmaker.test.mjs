import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-reedmaker.js',import.meta.url),'utf8');
const reeds=[[2,4],[3,3],[4,2]];
function boot(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},controls(v){buttons=v;},
    addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;outcome.value={won,message};}};
  return {game:factory(api),state,outcome,metadata,buttons:()=>buttons};
}
function shape(g,tip,heart){while(g.state.tip<tip)g.game.action('tip-up');while(g.state.tip>tip)g.game.action('tip-down');while(g.state.heart<heart)g.game.action('heart-up');while(g.state.heart>heart)g.game.action('heart-down');g.game.action('test');}
test('registers six controls and calibrates all three reed profiles for 60 points',()=>{
  const g=boot();g.game.init();assert.equal(g.metadata[0],'Pocket Reedmaker');assert.equal(g.buttons().length,6);
  for(const [tip,heart] of reeds)shape(g,tip,heart);
  assert.equal(g.state.score,60);assert.equal(g.outcome.value.won,true);assert.equal(g.state.reed,3);
});
test('rejects incorrect tip or heart settings and three errors end the session',()=>{
  const g=boot();g.game.init();g.game.action('test');g.game.action('test');g.game.action('test');
  assert.equal(g.state.errors,3);assert.equal(g.outcome.value.won,false);
});
test('tip and heart controls remain within their physical ranges',()=>{
  const g=boot();g.game.init();for(let i=0;i<10;i++){g.game.action('tip-up');g.game.action('heart-down');}
  assert.equal(g.state.tip,5);assert.equal(g.state.heart,1);
});
test('timeout ends the session and restart restores the first blank',()=>{
  const g=boot();g.game.init();g.game.update(116);assert.equal(g.outcome.value.won,false);
  g.game.action('restart');assert.equal(g.state.ended,false);assert.equal(g.state.reed,0);
  assert.equal(g.state.tip,3);assert.equal(g.state.heart,3);assert.equal(g.state.errors,0);
});
test('completed session ignores further calibration changes',()=>{
  const g=boot();g.game.init();for(const [tip,heart] of reeds)shape(g,tip,heart);
  g.game.action('tip-up');assert.equal(g.state.score,60);assert.equal(g.state.tip,4);
});
