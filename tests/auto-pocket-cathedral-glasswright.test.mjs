import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-night-sky-shield-inspector.js',import.meta.url),'utf8');
let metadata,factory;
vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
function boot(){
 const state={score:0};let result=null;
 const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{game,state,get result(){return result;}};
}
assert.equal(metadata[0],'Pocket Night-Sky Shield Inspector');
{
 const g=boot();
 for(const [turns,shield] of [[2,true],[1,false],[3,true]]){
  for(let i=0;i<turns;i++)g.game.action('rotate');
  if(shield)g.game.action('shield');
  g.game.action('test');
 }
 assert.equal(g.state.score,60);assert.equal(g.result.won,true);
}
{
 const g=boot();g.game.action('test');g.game.action('test');g.game.action('test');
 assert.equal(g.state.mistakes,3);assert.equal(g.result.won,false);
}
{
 const g=boot();g.game.update(121);assert.equal(g.result.won,false);
}
{
 const g=boot();g.game.action('rotate');g.game.action('shield');g.game.action('test');g.game.action('restart');
 assert.equal(g.state.round,0);assert.equal(g.state.facing,0);assert.equal(g.state.cutoff,false);assert.equal(g.state.mistakes,0);assert.equal(g.state.score,0);assert.equal(g.state.t,120);
}
console.log('Pocket Night-Sky Shield Inspector regression tests passed.');
