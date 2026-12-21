import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-constellation-tracer.js',import.meta.url),'utf8');
let factory,meta;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
vm.runInNewContext(source,{window,Math});
const state={score:0};let outcome;
const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w,msg){state.ended=true;outcome={w,msg};}};
const game=factory(api);game.init();
assert.equal(meta[0],'Pocket Constellation Tracer');
const boards=[[[70,150],[180,105],[286,150],[235,260],[112,280]],[ [62,130],[160,90],[285,125],[300,275],[180,335],[72,280]],[[65,110],[180,80],[295,115],[310,235],[240,340],[120,340],[48,235]]];
const routes=[[0,2,1,4,3],[0,1,3,4,5,2],[0,2,3,4,5,6,1]];
for(let round=0;round<3;round++){for(const i of routes[round])game.tap(boards[round][i][0],boards[round][i][1]+55);}
assert.equal(outcome.w,true);assert.ok(state.score>0);
game.action('restart');outcome=undefined;assert.equal(state.round,0);assert.equal(state.ended,false);
game.tap(boards[0][2][0],boards[0][2][1]+55);assert.equal(state.errors,1);
game.action('undo');assert.equal(state.path.length,0);
for(let i=0;i<3;i++)game.tap(boards[0][(i+1)%5][0],boards[0][(i+1)%5][1]+55);
assert.equal(outcome.w,false);
