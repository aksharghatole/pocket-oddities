import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-bow-rehairer.js',import.meta.url),'utf8');
const targets=[[2,5],[4,2],[5,4]];
function boot(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;outcome.value={won,message};}};
  return {game:factory(api),state,outcome,metadata,buttons:()=>buttons};
}
function shape(g,tension,spread){
  while(g.state.tension<tension)g.game.action('tension-up');
  while(g.state.tension>tension)g.game.action('tension-down');
  while(g.state.spread<spread)g.game.action('spread-up');
  while(g.state.spread>spread)g.game.action('spread-down');
  g.game.action('test');
}
test('registers six touch controls and completes all three bow profiles for 60 points',()=>{
  const g=boot();g.game.init();
  assert.equal(g.metadata[0],'Pocket Bow Rehairer');assert.equal(g.buttons().length,6);
  for(const [tension,spread] of targets)shape(g,tension,spread);
  assert.equal(g.state.score,60);assert.equal(g.outcome.value.won,true);assert.equal(g.state.bow,3);
});
test('rejects an incorrect tension or spread and three failed draw tests end the session',()=>{
  const g=boot();g.game.init();g.game.action('test');g.game.action('test');g.game.action('test');
  assert.equal(g.state.errors,3);assert.equal(g.outcome.value.won,false);
});
test('tension and ribbon spread remain within physical bounds',()=>{
  const g=boot();g.game.init();
  for(let i=0;i<12;i++){g.game.action('tension-up');g.game.action('spread-down');}
  assert.equal(g.state.tension,5);assert.equal(g.state.spread,1);
});
test('timeout ends the session and restart restores the first bow',()=>{
  const g=boot();g.game.init();g.game.update(121);
  assert.equal(g.outcome.value.won,false);
  g.game.action('restart');
  assert.equal(g.state.ended,false);assert.equal(g.state.bow,0);
  assert.equal(g.state.tension,3);assert.equal(g.state.spread,3);assert.equal(g.state.errors,0);
});
test('completed session ignores further calibration changes',()=>{
  const g=boot();g.game.init();for(const [tension,spread] of targets)shape(g,tension,spread);
  g.game.action('tension-up');assert.equal(g.state.score,60);assert.equal(g.state.tension,5);
});
