import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-sourdough-starter.js',import.meta.url),'utf8');
function boot(){let factory,meta,result;const state={score:0,ended:false};vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}});const game=factory({state,art:{base(){},R(){},O(){},T(){}},colors:{yellow:'y',white:'w',mint:'g',orange:'o'},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(w,msg){if(state.ended)return;result={won:w,msg};state.ended=true;}});game.init();return {game,state,meta,result:()=>result};}
function tune(r,water,temp){while(r.state.hydration<water)r.game.action('water-up');while(r.state.hydration>water)r.game.action('water-down');while(r.state.temp<temp)r.game.action('warm');while(r.state.temp>temp)r.game.action('cool');r.game.action('feed');}
test('registers and initializes a timed three-culture game',()=>{const r=boot();assert.equal(r.meta[0],'Pocket Sourdough Starter');assert.equal(r.state.t,105);assert.equal(r.state.stage,0);});
test('correct hydration and temperature complete all cultures for 60 points',()=>{const r=boot();tune(r,100,24);assert.equal(r.state.score,20);tune(r,85,21);assert.equal(r.state.score,40);tune(r,110,26);assert.equal(r.state.score,60);assert.equal(r.result().won,true);});
test('three incorrect feeds end the game and later actions are ignored',()=>{const r=boot();r.game.action('feed');r.game.action('feed');r.game.action('feed');assert.equal(r.state.misses,3);assert.equal(r.result().won,false);r.game.action('water-up');assert.equal(r.state.hydration,90);});
test('hydration and temperature controls stay within limits',()=>{const r=boot();for(let i=0;i<20;i++){r.game.action('water-down');r.game.action('cool');}assert.equal(r.state.hydration,60);assert.equal(r.state.temp,16);for(let i=0;i<30;i++){r.game.action('water-up');r.game.action('warm');}assert.equal(r.state.hydration,140);assert.equal(r.state.temp,32);});
test('canvas lower touch zone feeds current culture',()=>{const r=boot();r.game.tap(180,400);assert.equal(r.state.misses,1);});
test('timeout ends without awarding points',()=>{const r=boot();r.game.timeout();assert.equal(r.result().won,false);assert.equal(r.state.score,0);});
