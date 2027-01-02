import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-incline-engineer.js',import.meta.url),'utf8');
function create(){
  let metadata,factory;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){},meter(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},controls:b=>{api.buttons=b;},addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
const tune=(r,a,g)=>{while(r.state.angle<a)r.game.action('angle-up');while(r.state.angle>a)r.game.action('angle-down');while(r.state.grip<g)r.game.action('grip-up');while(r.state.grip>g)r.game.action('grip-down');};

test('registers one game and six accessible touch controls',()=>{
 const r=create();assert.equal(r.metadata[0],'Pocket Incline Engineer');
 assert.deepEqual(Array.from(r.api.buttons,b=>b[1]),['angle-down','angle-up','grip-down','grip-up','test','restart']);
});
test('all three cargo profiles can be calibrated for a safe stop',()=>{
 const r=create();for(const [a,g] of [[12,2],[18,4],[22,1]]){tune(r,a,g);r.game.action('test');}
 assert.equal(r.api.result.won,true);assert.equal(r.state.score,60);assert.equal(r.state.job,3);
});
test('angle and grip remain inside their physical adjustment limits',()=>{
 const r=create();for(let i=0;i<30;i++){r.game.action('angle-down');r.game.action('grip-down');}
 assert.equal(r.state.angle,8);assert.equal(r.state.grip,1);
 for(let i=0;i<30;i++){r.game.action('angle-up');r.game.action('grip-up');}
 assert.equal(r.state.angle,26);assert.equal(r.state.grip,5);
});
test('three missed stopping distances end the shift',()=>{
 const r=create();tune(r,8,1);for(let i=0;i<3;i++)r.game.action('test');
 assert.equal(r.api.result.won,false);assert.equal(r.state.misses,3);
});
test('restart restores the first delivery and initial calibration',()=>{
 const r=create();tune(r,12,2);r.game.action('test');r.game.action('restart');
 assert.equal(r.state.job,0);assert.equal(r.state.angle,15);assert.equal(r.state.grip,3);
 assert.equal(r.state.score,0);assert.equal(r.state.misses,0);
});
test('timer expires and post-finish actions are ignored',()=>{
 const r=create();r.game.update(0.1);r.state.timeLeft=0.05;r.game.update(0.1);
 assert.equal(r.api.result.won,false);const before=r.state.angle;r.game.action('angle-up');assert.equal(r.state.angle,before);
});
