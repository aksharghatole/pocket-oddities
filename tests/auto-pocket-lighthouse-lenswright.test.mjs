import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source=await readFile(new URL('../game-packs/auto-pocket-lighthouse-lenswright.js',import.meta.url),'utf8');
let metadata,factory;
const window={PocketOddities:{register(meta,make){metadata=meta;factory=make;}}};
vm.runInNewContext(source,{window});
function game(){
 const state={score:0,ended:false};
 const calls={controls:[],finish:[],beeps:0};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa',orange:'#f80'},art:{base(){},R(){},O(){},S(){},L(){},T(){}},helpers:{},controls(v){calls.controls=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;calls.finish.push({won,message});},beep(){calls.beeps++;}};
 return {g:factory(api),state,calls};
}
test('registers Lighthouse Lenswright with stable expansion metadata',()=>{assert.equal(metadata[0],'Lighthouse Lenswright');assert.equal(metadata[1],'strategy');assert.equal(typeof factory,'function');});
test('rotates in 45 degree steps and guides all ships for 60 points',()=>{const {g,state,calls}=game();g.init();g.action('right');assert.equal(state.heading,45);g.action('signal');assert.equal(state.score,20);g.action('right');g.action('right');g.action('right');g.action('signal');assert.equal(state.score,40);for(let i=0;i<3;i++)g.action('right');g.action('signal');assert.equal(state.score,60);assert.equal(calls.finish[0].won,true);});
test('misses can be corrected but three misses end the watch',()=>{const {g,state,calls}=game();g.init();g.action('signal');assert.equal(state.misses,1);g.action('signal');g.action('signal');assert.equal(state.ended,true);assert.equal(calls.finish[0].won,false);});
test('restart resets heading, timer, mistakes and score-independent progress',()=>{const {g,state}=game();g.init();g.action('right');g.action('signal');g.action('restart');assert.equal(state.heading,0);assert.equal(state.round,0);assert.equal(state.misses,0);assert.equal(state.t,100);assert.equal(state.ended,false);assert.equal(state.score,0);});
test('timer expiry ends the night watch',()=>{const {g,state,calls}=game();g.init();g.update(101);assert.equal(state.ended,true);assert.equal(calls.finish[0].won,false);});
