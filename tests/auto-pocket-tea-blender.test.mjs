import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-tea-blender.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
  const game=factory({state,art:{base(){},R(){},T(){}},colors:{yellow:'y',white:'w',muted:'m',mint:'g',orange:'o'},controls(){},addScore(n=1){state.score+=n;},finish(w){if(state.ended)return;result=w;state.ended=true;}});
  game.init();return {game,state,metadata,result:()=>result};
}
function brew(r,assamDelta,darjDelta){
  const steps=[[assamDelta,'assam'],[darjDelta,'darjeeling']];
  if(assamDelta>0&&darjDelta<0)steps.reverse();
  for(const [delta,key] of steps)for(let i=0;i<Math.abs(delta);i++)r.game.action(key+'-'+(delta>0?'up':'down'));
  r.game.action('brew');
}
test('registers tea puzzle and initializes a 100 percent blend',()=>{
 const r=boot();assert.equal(r.metadata[0],'Pocket Tea Blender');assert.equal(r.state.t,110);
 assert.equal(r.state.assam+r.state.darjeeling+r.state.mint,100);
});
test('three exact recipes earn 60 points and finish',()=>{
 const r=boot();brew(r,2,-1);assert.equal(r.state.score,20);brew(r,-2,2);assert.equal(r.state.score,40);brew(r,5,-4);
 assert.equal(r.state.score,60);assert.equal(r.result(),true);assert.equal(r.state.batch,2);
});
test('wrong recipes count misses and third miss ends the game',()=>{
 const r=boot();r.game.action('brew');r.game.action('brew');r.game.action('brew');
 assert.equal(r.state.misses,3);assert.equal(r.result(),false);r.game.action('assam-up');assert.equal(r.state.assam,40);
});
test('ingredient percentages remain bounded and total 100',()=>{
 const r=boot();for(let i=0;i<30;i++)r.game.action('assam-up');
 assert.equal(r.state.assam,100);assert.equal(r.state.darjeeling,0);assert.equal(r.state.mint,0);
 for(let i=0;i<30;i++)r.game.action('assam-down');
 assert.equal(r.state.assam,0);assert.equal(r.state.darjeeling,0);assert.equal(r.state.mint,100);
});
test('mint controls preserve the total blend',()=>{
 const r=boot();r.game.action('mint-up');assert.equal(r.state.mint,25);assert.equal(r.state.darjeeling,35);
 r.game.action('mint-down');assert.equal(r.state.mint,20);assert.equal(r.state.assam+r.state.darjeeling+r.state.mint,100);
});
test('timeout finishes without awarding points',()=>{const r=boot();r.game.timeout();assert.equal(r.result(),false);assert.equal(r.state.score,0);});
