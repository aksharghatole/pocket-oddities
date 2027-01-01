import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-herbarium-press.js',import.meta.url),'utf8');
const specimens=[{blotter:2,weight:3,dry:2},{blotter:1,weight:2,dry:3},{blotter:3,weight:1,dry:1}];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},O(){},T(){}},controls(v){buttons=v??[];},
    addScore(v=1){state.score+=v;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
function complete(g,p){
  for(let i=0;i<p.blotter;i++)g.game.action('blotter-up');
  for(let i=1;i<p.weight;i++)g.game.action('weight-up');
  g.game.action('press');
  for(let i=1;i<p.dry;i++)g.game.action('dry-up');
  g.game.action('dry');g.game.action('inspect');
}
test('registers nine controls and preserves all three specimens for 60 points',()=>{
  const g=createGame();g.game.init();
  assert.equal(g.metadata[0],'Pocket Herbarium Press');
  assert.deepEqual(Array.from(g.buttons(),b=>b[1]),['blotter-up','blotter-down','weight-up','weight-down','dry-up','dry-down','press','dry','inspect']);
  assert.equal(g.state.t,120);
  specimens.forEach(p=>complete(g,p));
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.specimen,3);
});
test('rejects wrong stack settings and three damaged specimens end the session',()=>{
  const g=createGame();g.game.init();
  g.game.action('press');g.game.action('press');g.game.action('press');
  assert.equal(g.state.mistakes,3);assert.equal(g.result.outcome?.won,false);
});
test('drying is gated by pressing and inspection is gated by drying',()=>{
  const g=createGame();g.game.init();
  g.game.action('dry');assert.equal(g.state.mistakes,1);
  g.game.init();g.game.action('inspect');assert.equal(g.state.mistakes,1);
});
test('dial values remain bounded and timeout ends the session',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<12;i++){g.game.action('blotter-up');g.game.action('weight-up');g.game.action('dry-up');}
  assert.equal(g.state.blotter,4);assert.equal(g.state.weight,4);assert.equal(g.state.dryTime,4);
  g.game.timeout();assert.equal(g.result.outcome?.won,false);
});
test('restart clears progress, mistakes and settings',()=>{
  const g=createGame();g.game.init();complete(g,specimens[0]);g.game.init();
  assert.equal(g.state.score,0);assert.equal(g.state.specimen,0);assert.equal(g.state.mistakes,0);
  assert.equal(g.state.blotter,0);assert.equal(g.state.weight,1);assert.equal(g.state.dryTime,1);
});
test('settings cannot be changed after the specimen has dried',()=>{
  const g=createGame();g.game.init();complete(g,specimens[0]);
  // A new sheet starts clean; prepare it, dry it, then attempt to alter a setting.
  const p=specimens[1];
  for(let i=0;i<p.blotter;i++)g.game.action('blotter-up');
  for(let i=1;i<p.weight;i++)g.game.action('weight-up');
  g.game.action('press');
  for(let i=1;i<p.dry;i++)g.game.action('dry-up');
  g.game.action('dry');g.game.action('dry-up');
  assert.equal(g.state.mistakes,1);assert.equal(g.state.dried,false);
});
