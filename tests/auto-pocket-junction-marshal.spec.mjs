import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-junction-marshal.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};
}
function clearJunction(g){
  g.game.action('phase-ns');
  for(let i=0;i<4;i++)g.game.action('dispatch');
  g.game.action('all-red');
  g.game.action('phase-ew');
  for(let i=0;i<4;i++)g.game.action('dispatch');
}
test('registers a four-approach signal desk with five thumb controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Junction Marshal');expect(g.api.buttons).toHaveLength(5);expect(Array.from(g.state.queues)).toEqual([2,2,2,2]);expect(g.state.score).toBe(0);});
test('all-red clearance is required before changing crossing phases',()=>{const g=boot();g.game.action('phase-ns');g.game.action('phase-ew');expect(g.state.phase).toBe('ns');expect(g.state.violations).toBe(1);g.game.action('all-red');g.game.action('phase-ew');expect(g.state.phase).toBe('ew');});
test('dispatching on red three times safely ends the shift',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('dispatch');expect(g.result().won).toBe(false);expect(g.state.violations).toBe(3);});
test('three junctions can be cleared with alternating green phases',()=>{const g=boot();for(let i=0;i<3;i++)clearJunction(g);expect(g.result().won).toBe(true);expect(g.state.junction).toBe(2);expect(g.state.served).toBeGreaterThanOrEqual(20);expect(g.state.score).toBe(g.state.served*2);});
test('timer ends an unfinished shift and restart restores the first junction',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.junction).toBe(0);expect(g.state.phase).toBe('all-red');expect(g.state.queues).toEqual([2,2,2,2]);});
test('compact Android touchscreen completes junctions through accessible signal controls',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Junction Marshal');
  await page.getByRole('button',{name:'Play Pocket Junction Marshal',exact:true}).tap();
  const ns=page.getByRole('button',{name:'N/S GREEN'}),ew=page.getByRole('button',{name:'E/W GREEN'}),red=page.getByRole('button',{name:'ALL RED'}),go=page.getByRole('button',{name:'DISPATCH'});
  for(let stage=0;stage<3;stage++){
    await ns.tap();for(let i=0;i<4;i++)await go.tap();
    await red.tap();await ew.tap();for(let i=0;i<4;i++)await go.tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('80');
});
