import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-saffron-sorter.js',import.meta.url),'utf8');
const route=['saffron','byproduct','compost','saffron','compost','byproduct','saffron','byproduct','compost','compost','saffron','byproduct'];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{},art:{base(){},R(){},O(){},T(){},L(){}},
    controls(v){buttons=v??[];},addScore(v=1){state.score+=v;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
test('registers three trays and sorts the complete 12-part harvest for 60 points',()=>{
  const g=createGame();g.game.init();
  assert.equal(g.metadata[0],'Pocket Saffron Sorter');
  assert.equal(g.metadata[1],'puzzle');
  assert.deepEqual(Array.from(g.buttons(),b=>b[1]),['saffron','byproduct','compost']);
  route.forEach(bin=>g.game.action(bin));
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.index,12);
  assert.equal(g.state.sorted.saffron,4);assert.equal(g.state.sorted.byproduct,4);assert.equal(g.state.sorted.compost,4);
});
test('three mis-sorts spoil the batch and prevent further scoring',()=>{
  const g=createGame();g.game.init();
  g.game.action('byproduct');g.game.action('compost');g.game.action('saffron');
  assert.equal(g.state.mistakes,3);assert.equal(g.result.outcome?.won,false);
  const score=g.state.score;g.game.action('saffron');assert.equal(g.state.score,score);
});
test('wrong sorting advances the current part but costs one mistake',()=>{
  const g=createGame();g.game.init();g.game.action('compost');
  assert.equal(g.state.index,1);assert.equal(g.state.mistakes,1);assert.equal(g.state.score,0);
});
test('restart resets tray totals, score, mistakes and timer; timeout ends the harvest',()=>{
  const g=createGame();g.game.init();g.game.action('saffron');g.game.action('compost');
  g.game.init();
  assert.equal(g.state.index,0);assert.equal(g.state.score,0);assert.equal(g.state.mistakes,0);
  assert.equal(g.state.sorted.saffron,0);assert.equal(g.state.sorted.byproduct,0);assert.equal(g.state.sorted.compost,0);assert.equal(g.state.t,90);
  g.game.timeout();assert.equal(g.result.outcome?.won,false);
});
test('timer decreases and closes the harvest at zero',()=>{
  const g=createGame();g.game.init();g.game.update(89);assert.equal(g.state.t,1);
  g.game.update(1);assert.equal(g.result.outcome?.won,false);
});
