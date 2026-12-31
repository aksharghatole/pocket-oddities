import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game-packs/auto-pocket-fencing-maestro.js',import.meta.url),'utf8');
let metadata,factory;
vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
function boot(){
 const state={score:0};let result=null;
 const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{game,state,get result(){return result;}};
}
assert.equal(metadata[0],'Pocket Fencing Maestro');
{
 const g=boot();
 for(const lane of ['high','low','low']){g.game.action('parry-'+lane);g.game.action('riposte');}
 assert.equal(g.state.touches,3);assert.equal(g.state.score,60);assert.equal(g.result.won,true);
}
{
 const g=boot();g.game.action('parry-low');
 assert.equal(g.state.hitsAgainst,1);assert.equal(g.state.phase,'read');
 g.game.action('parry-high');g.game.action('riposte');
 assert.equal(g.state.touches,1);
}
{
 const g=boot();g.game.action('riposte');assert.equal(g.state.touches,0);
 g.game.update(3.3);assert.equal(g.state.hitsAgainst,1);
}
{
 const g=boot();g.game.action('parry-high');g.game.update(1.3);
 assert.equal(g.state.hitsAgainst,1);
}
{
 const g=boot();g.game.action('parry-high');g.game.action('riposte');g.game.action('restart');
 assert.equal(g.state.touches,0);assert.equal(g.state.hitsAgainst,0);assert.equal(g.state.score,0);assert.equal(g.state.phase,'read');
}
{
 const g=boot();g.game.update(91);assert.equal(g.result.won,false);
}
console.log('Pocket Fencing Maestro regression tests passed.');
