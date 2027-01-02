import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-shoelace-architect.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window},{timeout:1000});
function start(){
  const state={score:0,ended:false};let outcome,buttons=[];
  const api={state,colors:{yellow:'#ffe18d',mint:'#8af0c8',white:'#ffffff',muted:'#9aa8bd'},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();
  return {game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
const orders=[
  [['cross','cross','straight'],'bow'],
  [['ladder','ladder','cross'],'double'],
  [['straight','cross','straight'],'bow']
];
assert.equal(metadata[0],'Pocket Shoelace Architect');
assert.equal(metadata[1],'puzzle');
{
  const g=start();assert.equal(g.buttons().length,7);assert.equal(g.state.t,110);
  for(const [steps,finish] of orders){for(const step of steps)g.game.action(step);g.game.action(finish);}
  assert.equal(g.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.round,3);
}
{
  const g=start();g.game.action('cross');g.game.action('undo');assert.equal(g.state.step,0);
  for(const step of ['cross','cross','straight'])g.game.action(step);
  g.game.action('double');assert.equal(g.state.misses,1);assert.equal(g.state.step,0);
  for(let i=0;i<3;i++){for(const step of ['cross','cross','straight'])g.game.action(step);g.game.action('double');}
  assert.equal(g.outcome?.won,false);assert.equal(g.state.misses,3);
  const score=g.state.score;g.game.action('cross');assert.equal(g.state.score,score);
}
{
  const g=start();g.game.action('cross');g.game.action('restart');
  assert.equal(g.state.round,0);assert.equal(g.state.step,0);assert.equal(g.state.score,0);
  assert.equal(g.state.misses,0);assert.equal(g.state.t,110);
}
{
  const g=start();g.game.timeout();assert.equal(g.outcome?.won,false);
  g.game.action('cross');assert.equal(g.state.score,0);
}
{
  const g=start();for(const [steps,finish] of orders){for(const step of steps)g.game.action(step);g.game.action(finish);}
  assert.doesNotThrow(()=>g.game.draw());
}
console.log('Pocket Shoelace Architect regression checks passed.');
