import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-cathedral-glasswright.js',import.meta.url),'utf8');
let metadata,factory;
vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
function boot(){
 const state={score:0};let result=null;
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{game,state,get result(){return result;}};
}
assert.equal(metadata[0],'Pocket Cathedral Glasswright');
{
 const g=boot();
 for(let round=0;round<3;round++){
  const pattern=[...[0,1,2,1,2,3,2,3,0],...[3,2,1,0,1,2,3,0,1],...[1,3,0,2,0,3,1,2,3]][round*9];
  const patterns=[[0,1,2,1,2,3,2,3,0],[3,2,1,0,1,2,3,0,1],[1,3,0,2,0,3,1,2,3]][round];
  for(let i=0;i<9;i++){g.game.action('glass-'+patterns[i]);g.game.tap(91+(i%3)*60,255+Math.floor(i/3)*55);}
 }
 assert.equal(g.state.score,60);assert.equal(g.result.won,true);
}
{
 const g=boot();g.game.action('glass-3');
 for(let i=0;i<3;i++)g.game.tap(91+(i%3)*60,255+Math.floor(i/3)*55);
 assert.equal(g.state.mistakes,3);assert.equal(g.result.won,false);
}
{
 const g=boot();g.game.update(121);assert.equal(g.result.won,false);
}
{
 const g=boot();g.game.action('glass-1');g.game.tap(91,255);g.game.action('restart');
 assert.equal(g.state.round,0);assert.equal(g.state.filled,0);assert.equal(g.state.mistakes,0);assert.equal(g.state.score,0);assert.equal(g.state.t,120);
}
console.log('Pocket Cathedral Glasswright regression tests passed.');
