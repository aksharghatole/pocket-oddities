import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../game-packs/auto-pocket-paddle-carver.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
function start(){
  const state={score:0};let outcome;
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(rows){api.buttons=rows;},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();return{game,state,api,get outcome(){return outcome;}};
}
function act(g,...names){for(const name of names)g.game.action(name);}
assert.equal(metadata[0],'Pocket Paddle Carver');
assert.equal(metadata[1],'puzzle');
{
  const g=start();g.game.draw();
  assert.equal(g.api.buttons.length,8);
  act(g,'width-up','length-up','feather-down','test');
  assert.equal(g.state.order,1);
  act(g,'width-up','length-down','feather-up','test');
  assert.equal(g.state.order,2);
  act(g,'width-down','width-down','length-up','length-up','feather-up','test');
  assert.equal(g.outcome.won,true);
  assert.equal(g.state.score,60);
}
{
  const g=start();act(g,'test','test','test');
  assert.equal(g.state.mistakes,3);
  assert.equal(g.outcome.won,false);
}
{
  const g=start();g.game.update(111);
  assert.equal(g.outcome.won,false);
  g.game.action('restart');
  assert.equal(g.state.ended,false);
  assert.equal(g.state.order,0);
  assert.equal(g.state.width,2);
  assert.equal(g.state.length,3);
  assert.equal(g.state.feather,2);
  assert.equal(g.state.score,0);
}
{
  const g=start();g.game.action('width-down');
  assert.equal(g.state.width,1,'measurements clamp at the lower bound');
  g.game.action('width-down');
  assert.equal(g.state.width,1);
}
console.log('Pocket Paddle Carver regression checks passed.');
