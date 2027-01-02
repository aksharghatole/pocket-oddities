import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-grid-load-dispatcher.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#aaa',pink:'#f0a'},controls:b=>buttons=b,addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game,buttons:()=>buttons};
}
const target=[[0,1,2,0,1,2],[0,1,2,1,2,0],[0,1,2,1,2,0]];
function route(r,round){
  const ys=[145,215,285],xs=[95,265],fx=[70,180,290];
  target[round].forEach((feeder,i)=>{r.game.tap(xs[i%2],ys[Math.floor(i/2)]);r.game.tap(fx[feeder],374);});
  r.game.action('certify');
}
test('registers one strategy game with touch-first controls',()=>{
  const r=create();assert.equal(r.metadata[0],'Pocket Grid Load Dispatcher');assert.equal(r.metadata[1],'strategy');
  assert.deepEqual(Array.from(r.buttons(),b=>b[1]),['certify','undo','restart']);
});
test('all three districts can be balanced for exactly 60 points',()=>{
  const r=create();for(let i=0;i<3;i++)route(r,i);
  assert.equal(r.api.result.won,true);assert.equal(r.state.score,60);assert.equal(r.state.round,2);
});
test('refuses certification while any appliance remains unassigned',()=>{
  const r=create();r.game.action('certify');assert.equal(r.state.mistakes,0);assert.equal(r.state.done,false);
  assert.match(r.state.note,/all six/i);
});
test('detects overloads and ends after three unsafe certifications',()=>{
  const r=create();
  for(let n=0;n<3;n++){for(let i=0;i<6;i++){r.game.tap(i%2?265:95,[145,215,285][Math.floor(i/2)]);r.game.tap(70,374);}r.game.action('certify');}
  assert.equal(r.state.mistakes,3);assert.equal(r.api.result.won,false);
});
test('undo restores the previous feeder assignment and restart clears progress',()=>{
  const r=create();r.game.tap(95,145);r.game.tap(70,374);assert.equal(r.state.assignments[0],0);
  r.game.action('undo');assert.equal(r.state.assignments[0],-1);assert.equal(r.state.selected,0);
  route(r,0);r.game.action('restart');assert.equal(r.state.round,0);assert.equal(r.state.score,0);assert.equal(r.state.assignments.every(x=>x===-1),true);
});
test('timer expires and actions after finish are ignored',()=>{
  const r=create();r.game.update(0.1);r.state.timeLeft=0.05;r.game.update(0.1);
  assert.equal(r.api.result.won,false);const before=r.state.assignments.slice();r.game.tap(95,145);assert.deepEqual(Array.from(r.state.assignments),Array.from(before));
});
