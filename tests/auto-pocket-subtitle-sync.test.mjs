import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-subtitle-sync.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
const scenes=[{offset:-1,hold:3},{offset:2,hold:4},{offset:0,hold:2}];
function start(){
  const state={score:0};let outcome;
  const api={state,helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},O(){},L(){},T(){}},controls(v){api.buttons=v;},beep(){},
    addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();
  return {game,state,api,get outcome(){return outcome;}};
}
function set(g,offset,hold){
  while(g.state.offset<offset)g.game.action('offset-up');
  while(g.state.offset>offset)g.game.action('offset-down');
  while(g.state.hold<hold)g.game.action('hold-up');
  while(g.state.hold>hold)g.game.action('hold-down');
  g.game.action('preview');g.game.action('sync');
}
assert.equal(metadata[0],'Pocket Subtitle Sync');
assert.equal(metadata[1],'puzzle');
{
  const g=start();assert.equal(g.state.t,115);assert.equal(g.api.buttons.length,6);
  for(const scene of scenes)set(g,scene.offset,scene.hold);
  assert.equal(g.outcome.won,true);assert.equal(g.state.score,60);assert.equal(g.state.scene,2);
}
{
  const g=start();g.game.action('sync');assert.equal(g.state.mistakes,0);
  for(let i=0;i<3;i++){g.game.action('offset-up');g.game.action('preview');g.game.action('sync');}
  assert.equal(g.state.mistakes,3);assert.equal(g.outcome.won,false);
}
{
  const g=start();for(let i=0;i<9;i++)g.game.action('offset-up');
  for(let i=0;i<9;i++)g.game.action('hold-up');
  assert.equal(g.state.offset,4);assert.equal(g.state.hold,6);
  g.game.timeout();assert.equal(g.outcome.won,false);
}
{
  const g=start();set(g,-1,3);g.game.init();
  assert.equal(g.state.score,0);assert.equal(g.state.scene,0);assert.equal(g.state.mistakes,0);
  assert.equal(g.state.offset,0);assert.equal(g.state.hold,2);
}
console.log('Pocket Subtitle Sync regression checks passed.');