import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-harmonica-bench.js',import.meta.url),'utf8');
function create(){let metadata,factory;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0,ended:false};const api={state,art:{base(){},R(){},T(){},L(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},controls:b=>api.buttons=b,addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};const game=factory(api);game.init();return{metadata,state,api,game};}
function tune(r,p,a){while(r.state.pitch<p)r.game.action('pitch-up');while(r.state.pitch>p)r.game.action('pitch-down');while(r.state.air<a)r.game.action('air-up');while(r.state.air>a)r.game.action('air-down');}
test('registers the harmonica game with six controls',()=>{const r=create();assert.equal(r.metadata[0],'Pocket Harmonica Bench');assert.deepEqual(Array.from(r.api.buttons,b=>b[1]),['pitch-down','pitch-up','air-down','air-up','test','restart']);});
test('all three reed pairs can be tuned for 60 points',()=>{const r=create();for(const [p,a] of [[3,2],[6,4],[2,3]]){tune(r,p,a);r.game.action('test');}assert.equal(r.api.result.won,true);assert.equal(r.state.score,60);assert.equal(r.state.tuned,3);});
test('pitch and airflow controls stay within bounds',()=>{const r=create();for(let i=0;i<20;i++){r.game.action('pitch-down');r.game.action('air-down');}assert.equal(r.state.pitch,1);assert.equal(r.state.air,1);for(let i=0;i<20;i++){r.game.action('pitch-up');r.game.action('air-up');}assert.equal(r.state.pitch,8);assert.equal(r.state.air,6);});
test('three bad test notes end the session',()=>{const r=create();for(let i=0;i<3;i++)r.game.action('test');assert.equal(r.api.result.won,false);assert.equal(r.state.misses,3);});
test('restart clears score and restores first reed pair',()=>{const r=create();tune(r,3,2);r.game.action('test');r.game.action('restart');assert.equal(r.state.order,0);assert.equal(r.state.pitch,4);assert.equal(r.state.air,3);assert.equal(r.state.score,0);assert.equal(r.state.misses,0);});
test('timer ends the session and later actions are ignored',()=>{const r=create();r.game.update(106);assert.equal(r.api.result.won,false);const p=r.state.pitch;r.game.action('pitch-up');assert.equal(r.state.pitch,p);});
