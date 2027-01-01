import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-bookbinder.js',import.meta.url),'utf8');
const books=[{style:0,tension:2,glue:1},{style:1,tension:3,glue:2},{style:2,tension:2,glue:3}];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},T(){},L(){}},controls(v){buttons=v??[];},
    addScore(v=1){state.score+=v;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
function finishBook(g,b){
  for(let i=0;i<b.style;i++)g.game.action('style-next');
  for(let i=1;i<b.tension;i++)g.game.action('tension-up');
  for(let i=0;i<b.glue;i++)g.game.action('glue-up');
  g.game.action('sew');g.game.action('glue');g.game.action('case-in');
}
test('registers nine controls and completes all three bindings for 60 points',()=>{
  const g=createGame();g.game.init();
  assert.equal(g.metadata[0],'Pocket Bookbinder');
  assert.deepEqual(Array.from(g.buttons(),b=>b[1]),['style-prev','style-next','tension-down','tension-up','glue-down','glue-up','sew','glue','case-in']);
  assert.equal(g.state.t,120);
  books.forEach(b=>finishBook(g,b));
  assert.equal(g.result.outcome?.won,true);assert.equal(g.state.score,60);assert.equal(g.state.book,3);
});
test('rejects incorrect stitch structure or tension and three spoiled bindings end the shift',()=>{
  const g=createGame();g.game.init();
  g.game.action('sew');g.game.action('sew');g.game.action('sew');
  assert.equal(g.state.mistakes,3);assert.equal(g.result.outcome?.won,false);
});
test('gluing requires sewing and casing requires a glued spine',()=>{
  const g=createGame();g.game.init();
  g.game.action('glue');assert.equal(g.state.mistakes,1);
  g.game.init();
  g.game.action('tension-up');g.game.action('sew');g.game.action('case-in');
  assert.equal(g.state.mistakes,1);assert.equal(g.state.glued,false);
});
test('wrong adhesive amount spoils the current binding',()=>{
  const g=createGame();g.game.init();
  g.game.action('tension-up');g.game.action('glue-up');g.game.action('glue-up');
  g.game.action('sew');g.game.action('glue');
  assert.equal(g.state.mistakes,1);assert.equal(g.state.sewn,false);
});
test('style wraps and tension and glue settings remain bounded',()=>{
  const g=createGame();g.game.init();
  g.game.action('style-prev');assert.equal(g.state.style,2);
  for(let i=0;i<10;i++){g.game.action('tension-up');g.game.action('glue-up');}
  assert.equal(g.state.tension,4);assert.equal(g.state.glue,4);
  for(let i=0;i<10;i++){g.game.action('tension-down');g.game.action('glue-down');}
  assert.equal(g.state.tension,1);assert.equal(g.state.glue,0);
});
test('restart clears score, progress, mistakes and settings; timeout ends the shift',()=>{
  const g=createGame();g.game.init();finishBook(g,books[0]);g.game.init();
  assert.equal(g.state.score,0);assert.equal(g.state.book,0);assert.equal(g.state.mistakes,0);
  assert.equal(g.state.style,0);assert.equal(g.state.tension,1);assert.equal(g.state.glue,0);
  g.game.timeout();assert.equal(g.result.outcome?.won,false);
});
test('settings cannot be changed after signatures have been sewn',()=>{
  const g=createGame();g.game.init();g.game.action('tension-up');g.game.action('sew');
  g.game.action('glue-up');
  assert.equal(g.state.mistakes,1);assert.equal(g.state.sewn,false);
});
