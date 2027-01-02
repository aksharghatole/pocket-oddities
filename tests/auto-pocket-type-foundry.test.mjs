import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-type-foundry.js',import.meta.url),'utf8');
function setup(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,art:{base(){},R(){},T(){},L(){}},controls(v){buttons=v;},
    addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);game.init();return {game,state,result,metadata,buttons};
}
function solve(g,spacing,ink,pressure){
  const s=g.game.action.bind(g.game);
  for(let i=2;i<spacing;i++)s('space-up');
  for(let i=2;i>spacing;i--)s('space-down');
  for(let i=2;i<ink;i++)s('ink-up');
  for(let i=2;i>ink;i--)s('ink-down');
  for(let i=2;i<pressure;i++)s('press-up');
  for(let i=2;i>pressure;i--)s('press-down');
  s('pull');
}
test('registers eight controls and initializes a timed print order',()=>{
  const g=setup();assert.equal(g.metadata[0],'Pocket Type Foundry');
  assert.equal(g.buttons.length,8);assert.equal(g.state.t,110);assert.equal(g.state.job,0);
});
test('prints all three orders for exactly 60 points',()=>{
  const g=setup();solve(g,2,3,2);solve(g,4,2,3);solve(g,1,4,1);
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.job,3);
});
test('spoiled proofs count toward three-mistake failure',()=>{
  const g=setup();g.game.action('pull');g.game.action('pull');g.game.action('pull');
  assert.equal(g.result.outcome?.won,false);assert.equal(g.state.mistakes,3);
});
test('bounded controls stay between one and four',()=>{
  const g=setup();for(let i=0;i<8;i++)g.game.action('space-down');
  for(let i=0;i<8;i++)g.game.action('ink-up');
  assert.equal(g.state.spacing,1);assert.equal(g.state.ink,4);
});
test('restart clears order, settings, score and mistakes',()=>{
  const g=setup();g.game.action('space-up');g.game.action('pull');g.game.action('restart');
  assert.equal(g.state.job,0);assert.equal(g.state.spacing,2);assert.equal(g.state.score,0);assert.equal(g.state.mistakes,0);
});
test('timeout ends the shift and prevents further scoring',()=>{
  const g=setup();g.game.update(111);assert.equal(g.result.outcome?.won,false);
  g.game.action('pull');assert.equal(g.state.score,0);
});
test('drawing is safe before and after a finished print run',()=>{
  const g=setup();assert.doesNotThrow(()=>g.game.draw());solve(g,2,3,2);solve(g,4,2,3);solve(g,1,4,1);
  assert.doesNotThrow(()=>g.game.draw());
});
