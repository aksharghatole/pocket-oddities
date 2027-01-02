import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-falconry-flight-coach.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(w){if(state.ended)return;result=w;state.ended=true;}});
  game.init();return {game,state,metadata,result:()=>result};
}
function clearThreeFlights(r){
  r.game.action('height-up');r.game.action('lure-left');r.game.action('release');
  r.game.action('height-up');r.game.action('height-up');r.game.action('lure-right');r.game.action('lure-right');r.game.action('release');
  r.game.action('height-down');r.game.action('lure-left');r.game.action('release');
}
test('registers one strategy game and initializes five controls',()=>{
  const r=boot();assert.equal(r.metadata[0],'Pocket Falconry Flight Coach');assert.equal(r.metadata[1],'strategy');
  assert.equal(r.state.t,100);assert.equal(r.state.height,15);assert.equal(r.state.lure,1);
});
test('three correct recalls earn exactly 60 points',()=>{
  const r=boot();clearThreeFlights(r);assert.equal(r.result(),true);assert.equal(r.state.flight,3);assert.equal(r.state.score,60);
});
test('three poor releases end training and ignore later input',()=>{
  const r=boot();r.game.action('release');r.game.action('release');r.game.action('release');
  assert.equal(r.result(),false);assert.equal(r.state.misses,3);r.game.action('height-up');r.game.action('release');assert.equal(r.state.score,0);
});
test('height and lure controls remain within bounds',()=>{
  const r=boot();for(let i=0;i<30;i++)r.game.action('height-up');assert.equal(r.state.height,40);
  for(let i=0;i<30;i++)r.game.action('height-down');assert.equal(r.state.height,10);
  for(let i=0;i<30;i++)r.game.action('lure-left');assert.equal(r.state.lure,0);
  for(let i=0;i<30;i++)r.game.action('lure-right');assert.equal(r.state.lure,2);
});
test('timeout ends the game without scoring',()=>{
  const r=boot();r.game.timeout();assert.equal(r.result(),false);r.game.action('release');assert.equal(r.state.score,0);
});
test('tap zones map to all five controls',()=>{
  const r=boot();r.game.tap(100,400);assert.equal(r.state.height,20);r.game.tap(250,400);assert.equal(r.state.lure,2);
});

test('reinitialization restores the first flight after a failure',()=>{
  const r=boot();r.game.action('release');r.game.action('release');r.game.action('release');assert.equal(r.result(),false);
  r.game.init();assert.equal(r.state.flight,0);assert.equal(r.state.height,15);assert.equal(r.state.lure,1);assert.equal(r.state.misses,0);assert.equal(r.state.ended,false);
});
