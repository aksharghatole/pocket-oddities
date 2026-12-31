import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source=await readFile(new URL('../game-packs/auto-pocket-runway-de-icer.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(meta,make){metadata=meta;factory=make;}}};
vm.runInNewContext(source,{window});
function create(){
 const state={score:0,ended:false},calls={controls:[],finish:[]};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa',orange:'#f80'},art:{base(){},R(){},O(){},L(){},T(){}},controls(v){calls.controls=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;calls.finish.push({won,message});},beep(){}};
 return {game:factory(api),state,calls};
}
test('registers Runway De-Icer as a strategy expansion',()=>{assert.equal(metadata[0],'Runway De-Icer');assert.equal(metadata[1],'strategy');});
test('approves all three aircraft with correct fluid, mix and coverage for 60 points',()=>{const {game,state,calls}=create();game.init();game.action('inspect');game.action('fluid');game.action('mix');game.action('coverage');game.action('inspect');game.action('mix');game.action('mix');game.action('coverage');game.action('inspect');assert.equal(state.score,60);assert.equal(state.approved,3);assert.equal(calls.finish[0].won,true);});
test('three incorrect inspections close the runway',()=>{const {game,state,calls}=create();game.init();game.action('mix');game.action('inspect');game.action('inspect');game.action('inspect');assert.equal(state.faults,3);assert.equal(calls.finish[0].won,false);});
test('restart resets all settings, progress, faults, score and timer',()=>{const {game,state}=create();game.init();game.action('fluid');game.action('mix');game.action('inspect');game.action('restart');assert.equal(state.round,0);assert.equal(state.fluid,0);assert.equal(state.mix,0);assert.equal(state.coverage,0);assert.equal(state.faults,0);assert.equal(state.score,0);assert.equal(state.t,110);assert.equal(state.ended,false);});
test('timer expiry ends the shift',()=>{const {game,state,calls}=create();game.init();game.update(111);assert.equal(state.ended,true);assert.equal(calls.finish[0].won,false);});
