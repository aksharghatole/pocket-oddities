import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-pearl-grader.js',import.meta.url),'utf8');
function boot(){let factory,metadata,buttons=[];const state={score:0,ended:false};const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const api={state,art:{base(){},R(){},O(){},T(){}},controls(v){buttons=v;},beep(){},finish(won,message){state.ended=true;state.outcome={won,message};}};const game=factory(api);game.init();return{game,state,metadata,buttons:()=>buttons};}
test('registers one pearl grading game with six touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Pearl Grader');assert.equal(g.buttons().length,6);assert.equal(g.state.t,120);});
test('grades all nine pearls and awards exactly sixty points',()=>{const g=boot();for(const grade of ['LUXE','SELECT','COMMON','LUXE','SELECT','COMMON','LUXE','SELECT','COMMON'])g.game.action(grade);assert.equal(g.state.score,60);assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,true);});
test('rejects an incorrect tier without marking the pearl complete',()=>{const g=boot();g.game.action('COMMON');assert.equal(g.state.misses,1);assert.equal(g.state.graded[0][0],false);});
test('three incorrect grades end the appraisal',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('COMMON');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);});
test('reset clears the current lot and restart clears all progress',()=>{const g=boot();g.game.action('LUXE');g.game.action('reset');assert.deepEqual(Array.from(g.state.graded[0]),[false,false,false]);g.game.action('LUXE');g.game.init();assert.equal(g.state.score,0);assert.equal(g.state.lot,0);assert.equal(g.state.misses,0);});
test('timeout ends the grading session',()=>{const g=boot();g.game.timeout();assert.equal(g.state.outcome.won,false);});
