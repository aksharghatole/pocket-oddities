import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-canal-lockmaster.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,buttons=[];
 const state={score:0,ended:false};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const api={state,art:{base(){},R(){},T(){}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;state.outcome={won,message};},beep(){}};
 const game=factory(api);game.init();return {game,state,metadata,buttons:()=>buttons};
}
function passage(g,from,to){
 const enter=from==='LOWER'?'lower':'upper',exit=to==='LOWER'?'lower':'upper';
 g.game.action(enter);g.game.action('move');
 while(g.state.water!==(to==='LOWER'?1:5))g.game.action(to==='LOWER'?'drain':'fill');
 g.game.action(exit);g.game.action('move');
}
test('registers one canal lock game with six touch controls',()=>{const g=boot();assert.equal(g.metadata[0],'Pocket Canal Lockmaster');assert.equal(g.state.t,120);assert.equal(g.buttons().length,6);});
test('moves three boats through alternating lock levels for 60 points',()=>{const g=boot();passage(g,'LOWER','UPPER');passage(g,'UPPER','LOWER');passage(g,'LOWER','UPPER');assert.equal(g.state.score,60);assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,true);});
test('rejects an unsafe gate opening and counts a mistake',()=>{const g=boot();g.game.action('upper');assert.equal(g.state.misses,1);assert.equal(g.state.upperOpen,false);});
test('rejects water changes while a gate is open',()=>{const g=boot();g.game.action('lower');g.game.action('fill');assert.equal(g.state.water,1);assert.equal(g.state.misses,1);});
test('three unsafe operations end the shift and freeze controls',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('move');assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);const water=g.state.water;g.game.action('fill');assert.equal(g.state.water,water);});
test('water level stays between one and five and restart resets the lock',()=>{const g=boot();for(let i=0;i<10;i++)g.game.action('drain');assert.equal(g.state.water,1);g.game.action('lower');g.game.action('move');for(let i=0;i<10;i++)g.game.action('fill');assert.equal(g.state.water,5);g.game.action('restart');assert.equal(g.state.water,1);assert.equal(g.state.boatIn,false);assert.equal(g.state.misses,0);assert.equal(g.state.score,0);});
test('timeout ends an unfinished canal shift without awarding points',()=>{const g=boot();g.game.timeout();assert.equal(g.state.ended,true);assert.equal(g.state.outcome.won,false);assert.equal(g.state.score,0);});
