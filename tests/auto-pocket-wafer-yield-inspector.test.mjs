import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-wafer-yield-inspector.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={
    state,colors:{mint:'#b8e7df',white:'#fff',pink:'#f99',yellow:'#fd8'},
    helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},O(){},L(){},T(){}},
    controls(value){buttons=value||[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  const game=factory(api);
  return {game,state,result,metadata,buttons:()=>buttons};
}
test('registers four process controls and initializes the first wafer lot',()=>{
  const g=createGame();g.game.init();
  assert.equal(g.metadata[0],'Pocket Wafer Yield Inspector');
  assert.deepEqual(Array.from(g.buttons(),b=>b[1]),['coat','focus','etch','restart']);
  assert.equal(g.state.lot,0);assert.equal(g.state.t,105);assert.equal(g.state.mistakes,0);
});
test('diagnoses all three wafer signatures for 60 points',()=>{
  const g=createGame();g.game.init();
  g.game.action('coat');g.game.action('focus');g.game.action('etch');
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.lot,3);
});
test('three incorrect process changes quarantine the lots',()=>{
  const g=createGame();g.game.init();
  g.game.action('focus');g.game.action('etch');g.game.action('focus');
  assert.equal(g.result.outcome?.won,false);assert.equal(g.state.mistakes,3);
});
test('one wrong diagnosis can be recovered before the next lot',()=>{
  const g=createGame();g.game.init();
  g.game.action('focus');g.game.action('coat');
  assert.equal(g.state.mistakes,1);assert.equal(g.state.lot,1);
  g.game.action('focus');g.game.action('etch');
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);
});
test('restart clears score, lot, errors and elapsed time',()=>{
  const g=createGame();g.game.init();g.game.action('coat');g.game.update(12);g.game.action('restart');
  assert.equal(g.state.score,0);assert.equal(g.state.lot,0);assert.equal(g.state.mistakes,0);
  assert.equal(g.state.elapsed,0);assert.equal(g.state.ended,false);
});
test('timeout ends inspection and blocks further scoring',()=>{
  const g=createGame();g.game.init();g.game.update(106);
  assert.equal(g.result.outcome?.won,false);g.game.action('coat');assert.equal(g.state.score,0);
});
test('drawing the active lot is safe before and after completion',()=>{
  const g=createGame();g.game.init();assert.doesNotThrow(()=>g.game.draw());
  g.game.action('coat');g.game.action('focus');g.game.action('etch');assert.doesNotThrow(()=>g.game.draw());
});
