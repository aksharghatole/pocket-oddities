import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-glass-cutter.js',import.meta.url),'utf8');
const targets=[[18,24,2],[12,16,4],[22,14,3]];
function boot(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;outcome.value={won,message};}};
  return {game:factory(api),state,outcome,metadata,buttons:()=>buttons};
}
function set(g,key,value,up,down){while(g.state[key]<value)g.game.action(up);while(g.state[key]>value)g.game.action(down);}
function cut(g,w,h,p){set(g,'width',w,'width-up','width-down');set(g,'height',h,'height-up','height-down');set(g,'pressure',p,'pressure-up','pressure-down');g.game.action('cut');}
test('registers eight controls and cuts all three exact panes for 60 points',()=>{const g=boot();g.game.init();assert.equal(g.metadata[0],'Pocket Glass Cutter');assert.equal(g.buttons().length,8);for(const [w,h,p] of targets)cut(g,w,h,p);assert.equal(g.state.score,60);assert.equal(g.outcome.value.won,true);assert.equal(g.state.order,3);});
test('rejects incorrect measurements and three cracked panes end the shift',()=>{const g=boot();g.game.init();g.game.action('cut');g.game.action('cut');g.game.action('cut');assert.equal(g.state.errors,3);assert.equal(g.outcome.value.won,false);});
test('dimensions and cutter pressure remain within physical bounds',()=>{const g=boot();g.game.init();for(let i=0;i<40;i++){g.game.action('width-up');g.game.action('height-down');g.game.action('pressure-up');}assert.equal(g.state.width,28);assert.equal(g.state.height,8);assert.equal(g.state.pressure,5);});
test('timeout ends the shift and restart restores the first pane',()=>{const g=boot();g.game.init();g.game.update(121);assert.equal(g.outcome.value.won,false);g.game.action('restart');assert.equal(g.state.ended,false);assert.equal(g.state.order,0);assert.equal(g.state.width,16);assert.equal(g.state.height,20);assert.equal(g.state.pressure,3);assert.equal(g.state.errors,0);});
test('completed shift ignores further cutting actions',()=>{const g=boot();g.game.init();for(const [w,h,p] of targets)cut(g,w,h,p);g.game.action('cut');assert.equal(g.state.score,60);assert.equal(g.state.order,3);});
