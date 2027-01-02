import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-leather-tanner.js',import.meta.url),'utf8');
const recipes=[[40,24,6],[35,28,4],[45,22,8]];
function boot(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;outcome.value={won,message};}};
  return {game:factory(api),state,outcome,metadata,buttons:()=>buttons};
}
function adjust(g,key,target,up,down){while(g.state[key]<target)g.game.action(up);while(g.state[key]>target)g.game.action(down);}
function tan(g,ph,temp,tannin){
  adjust(g,'ph',ph,'ph-up','ph-down');
  adjust(g,'temp',temp,'temp-up','temp-down');
  adjust(g,'tannin',tannin,'tannin-up','tannin-down');
  g.game.action('tan');
}
test('registers eight controls and tans all three hides for 60 points',()=>{
  const g=boot();g.game.init();assert.equal(g.metadata[0],'Pocket Leather Tanner');assert.equal(g.buttons().length,8);
  for(const [ph,temp,tannin] of recipes)tan(g,ph,temp,tannin);
  assert.equal(g.state.score,60);assert.equal(g.outcome.value.won,true);assert.equal(g.state.hide,3);
});
test('rejects incorrect baths and three spoiled hides end the shift',()=>{
  const g=boot();g.game.init();g.game.action('tan');g.game.action('tan');g.game.action('tan');
  assert.equal(g.state.errors,3);assert.equal(g.outcome.value.won,false);
});
test('bath controls remain within their physical operating bounds',()=>{
  const g=boot();g.game.init();
  for(let i=0;i<40;i++){g.game.action('ph-up');g.game.action('temp-down');g.game.action('tannin-up');}
  assert.equal(g.state.ph,60);assert.equal(g.state.temp,18);assert.equal(g.state.tannin,10);
});
test('timeout ends the shift and restart restores the first hide',()=>{
  const g=boot();g.game.init();g.game.update(121);assert.equal(g.outcome.value.won,false);
  g.game.action('restart');assert.equal(g.state.ended,false);assert.equal(g.state.hide,0);
  assert.equal(g.state.ph,40);assert.equal(g.state.temp,25);assert.equal(g.state.tannin,5);assert.equal(g.state.errors,0);
});
test('completed shift ignores extra tanning actions',()=>{
  const g=boot();g.game.init();for(const [ph,temp,tannin] of recipes)tan(g,ph,temp,tannin);
  g.game.action('tan');assert.equal(g.state.score,60);assert.equal(g.state.hide,3);
});