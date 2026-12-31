import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-go-garden.js',import.meta.url),'utf8');
let factory,metadata;
const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
function start(){
  const state={score:0};let outcome;
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();return{game,state,api,get outcome(){return outcome;}};
}
assert.equal(metadata[0],'Pocket Go Garden');
assert.equal(metadata[1],'strategy');
{
 const g=start();g.game.draw();g.game.tap(180,255);
 assert.equal(g.state.board[12],1,'player places black at center');
 assert.equal(g.state.moves,2,'bot responds with a white move');
 assert.equal(g.state.turn,1,'player receives the next turn');
 const moves=g.state.moves;g.game.tap(180,255);assert.equal(g.state.moves,moves,'occupied point is rejected');
}
{
 const g=start();
 g.state.board[6]=2;g.state.board[1]=1;g.state.board[5]=1;g.state.board[7]=1;
 g.game.tap(120,255);
 assert.equal(g.state.board[6],0,'surrounded white group is captured');
 assert.equal(g.state.captures[0],1);
}
{
 const g=start();
 g.state.board[7]=2;g.state.board[11]=2;g.state.board[13]=2;g.state.board[17]=2;
 const moves=g.state.moves;g.game.tap(180,255);
 assert.equal(g.state.board[12],0,'suicide move is rejected');
 assert.equal(g.state.moves,moves);
}
{
 const g=start();g.state.board.fill(1);g.game.action('pass');
 assert.equal(g.outcome.won,true,'two consecutive passes score a completed board');
 assert.match(g.outcome.message,/Garden scored/);
}
{
 const g=start();g.game.update(121);assert.equal(g.outcome.won,false,'clock ends unfinished session');
 g.game.action('restart');assert.equal(g.state.ended,false);assert.equal(g.state.moves,0);assert.equal(g.state.board.every(v=>v===0),true);
}
console.log('Pocket Go Garden regression checks passed.');
