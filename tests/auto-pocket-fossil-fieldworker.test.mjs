import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fossil-fieldworker.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},colors:{yellow:'y',white:'w',mint:'g',orange:'o'},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(w){if(state.ended)return;result=w;state.ended=true;}});
  game.init();return {game,state,metadata,result:()=>result};
}
function clear(r,tool,pressure){
  r.game.action('tool-'+tool);r.game.action('pressure-'+pressure);r.game.action('clear');
}
test('registers and initializes a timed three-specimen excavation',()=>{
 const r=boot();assert.equal(r.metadata[0],'Pocket Fossil Fieldworker');assert.equal(r.state.t,120);
 assert.equal(r.state.specimen,0);assert.equal(r.state.layer,0);assert.equal(r.state.misses,0);
});
test('correct tools and pressure recover all fossils for exactly 60 points',()=>{
 const r=boot();
 clear(r,'brush','light');clear(r,'pick','firm');clear(r,'pick','light');
 assert.equal(r.state.score,20);assert.equal(r.state.specimen,1);
 clear(r,'pick','firm');clear(r,'brush','light');clear(r,'pick','light');
 assert.equal(r.state.score,40);assert.equal(r.state.specimen,2);
 clear(r,'pick','light');clear(r,'pick','firm');clear(r,'brush','light');
 assert.equal(r.state.score,60);assert.equal(r.result(),true);assert.equal(r.state.specimen,3);
});
test('three incorrect excavations end the game',()=>{
 const r=boot();r.game.action('tool-pick');r.game.action('pressure-light');
 r.game.action('clear');r.game.action('clear');r.game.action('clear');
 assert.equal(r.state.misses,3);assert.equal(r.result(),false);
 const score=r.state.score;r.game.action('tool-brush');r.game.action('clear');assert.equal(r.state.score,score);
});
test('tool and pressure selections remain independent',()=>{
 const r=boot();r.game.action('pressure-firm');assert.equal(r.state.pressure,'firm');assert.equal(r.state.tool,'brush');
 r.game.action('tool-pick');assert.equal(r.state.tool,'pick');assert.equal(r.state.pressure,'firm');
});
test('canvas lower touch zone clears the selected layer',()=>{
 const r=boot();r.game.tap(180,400);assert.equal(r.state.layer,1);assert.equal(r.state.score,0);
});
test('timeout ends the session without awarding points',()=>{
 const r=boot();r.game.timeout();assert.equal(r.result(),false);assert.equal(r.state.score,0);
});
