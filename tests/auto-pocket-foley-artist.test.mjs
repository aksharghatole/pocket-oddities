import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-foley-artist.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window},{timeout:1000});
function start(){
  const state={score:0,ended:false};let outcome,buttons=[];
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();
  return {game,state,buttons:()=>buttons,get outcome(){return outcome;}};
}
const scenes=[['rain','gravel','keys'],['metal','gravel','keys'],['static','metal','keys']];
assert.equal(metadata[0],'Pocket Foley Artist');
assert.equal(metadata[1],'weird');
{
  const g=start();assert.equal(g.buttons().length,6);assert.equal(g.state.t,120);
  for(const scene of scenes)for(const cue of scene)g.game.action(cue);
  assert.equal(g.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.scene,3);
}
{
  const g=start();g.game.action('static');assert.equal(g.state.mistakes,1);assert.equal(g.state.cue,0);
  g.game.action('rain');assert.equal(g.state.cue,1);
  g.game.action('static');g.game.action('static');
  assert.equal(g.outcome?.won,false);assert.equal(g.state.mistakes,3);
  const score=g.state.score;g.game.action('rain');assert.equal(g.state.score,score);
}
{
  const g=start();g.game.action('rain');g.game.action('restart');
  assert.equal(g.state.scene,0);assert.equal(g.state.cue,0);assert.equal(g.state.score,0);
  assert.equal(g.state.mistakes,0);assert.equal(g.state.t,120);
}
{
  const g=start();g.game.update(121);assert.equal(g.outcome?.won,false);
  g.game.action('rain');assert.equal(g.state.score,0);
}
{
  const g=start();for(const scene of scenes)for(const cue of scene)g.game.action(cue);
  assert.doesNotThrow(()=>g.game.draw());
}
console.log('Pocket Foley Artist regression checks passed.');
