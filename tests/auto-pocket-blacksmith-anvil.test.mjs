import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-blacksmith-anvil.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const api={state,art:{base(){},R(){},O(){},T(){}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome={won,message};},beep(){}};
  const game=factory(api);game.init();
  return {game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function strike(g,zone,force){
  g.game.action(zone);
  if(g.state.force!==force)g.game.action('force');
  g.game.action('hammer');
}
function forge(g,steps){
  for(const [zone,force] of steps)strike(g,zone,force);
  while(g.state.temp>700)g.game.action('air');
  while(g.state.temp<600)g.game.action('bellows');
  g.game.action('quench');
}
const plans=[
  [['heel','firm'],['mid','firm'],['tip','light']],
  [['tip','light'],['mid','firm'],['heel','firm']],
  [['heel','light'],['mid','firm'],['tip','firm']]
];
test('registers an Android-first anvil game with nine large controls',()=>{
  const g=boot();assert.equal(g.metadata[0],"Pocket Blacksmith's Anvil");assert.equal(g.state.t,120);assert.equal(g.buttons().length,9);
});
test('correct strike plans and safe quenching forge all three blades for 60 points',()=>{
  const g=boot();plans.forEach(p=>forge(g,p));
  assert.equal(g.state.score,60);assert.equal(Array.from(g.state.completed).join(','),'true,true,true');assert.equal(g.outcome()?.won,true);
});
test('wrong zone and force count as mistakes without advancing the strike plan',()=>{
  const g=boot();g.game.action('heel');g.game.action('hammer');
  assert.equal(g.state.misses,1);assert.equal(g.state.stage,0);
  g.game.action('force');g.game.action('mid');g.game.action('hammer');
  assert.equal(g.state.misses,2);assert.equal(g.state.stage,0);
});
test('three mistakes end the shift and later actions are ignored',()=>{
  const g=boot();g.game.action('mid');g.game.action('hammer');g.game.action('hammer');g.game.action('hammer');
  assert.equal(g.state.misses,3);assert.equal(g.outcome()?.won,false);
  const temp=g.state.temp;g.game.action('bellows');assert.equal(g.state.temp,temp);
});
test('bellows and air cooling stay bounded; reset restores the current blade',()=>{
  const g=boot();for(let i=0;i<30;i++)g.game.action('bellows');assert.equal(g.state.temp,900);
  for(let i=0;i<30;i++)g.game.action('air');assert.equal(g.state.temp,500);
  g.game.action('reset');assert.equal(g.state.temp,780);assert.equal(g.state.stage,0);assert.equal(g.state.misses,0);
});
test('rejects early and unsafe quenching',()=>{
  const g=boot();g.game.action('quench');assert.equal(g.state.misses,1);
  plans[0].forEach(p=>strike(g,...p));g.game.action('quench');
  assert.equal(g.state.score,20);
});
test('timeout ends the unfinished shift without a score',()=>{
  const g=boot();g.game.timeout();assert.equal(g.outcome()?.won,false);assert.equal(g.state.score,0);
});
