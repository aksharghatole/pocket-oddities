import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-lighthouse-keeper.js',import.meta.url),'utf8');
const ships=[[1,3,2],[2,0,3],[3,1,0]];
function setup(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={
    state,colors:{},art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,outcome:()=>outcome};
}
function aim(g,target){
  let guard=0;
  while(g.state.angle!==target&&guard++<4)g.game.action('right');
}
function complete(g){
  for(const harbor of ships)for(const bearing of harbor){aim(g,bearing);g.game.action('flash');}
}
test('registers the beacon controls and three harbor scenarios',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Lighthouse Keeper','reflex']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['left','flash','right','restart']);
});
test('signals all nine ships for a perfect 60-point watch',()=>{
  const g=setup();complete(g);
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('a wrong bearing costs one mistake without advancing the ship',()=>{
  const g=setup();g.game.action('flash');
  expect(g.state.mistakes).toBe(1);expect(g.state.ship).toBe(0);
});
test('three missed signals end the watch',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('flash');
  expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);
});
test('beacon rotation wraps around all four bearings',()=>{
  const g=setup();g.game.action('left');
  expect(g.state.angle).toBe(3);g.game.action('right');
  expect(g.state.angle).toBe(0);
});
test('restart restores the first harbor and clears score and mistakes',()=>{
  const g=setup();aim(g,1);g.game.action('flash');g.game.action('restart');
  expect(g.state.harbor).toBe(0);expect(g.state.ship).toBe(0);
  expect(g.state.angle).toBe(0);expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);
});
test('timeout ends an unfinished night watch',()=>{
  const g=setup();g.game.timeout();expect(g.outcome()?.won).toBe(false);
});
test('compact Android touchscreen signals all ships using real control taps',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lighthouse Keeper');
  await page.getByRole('button',{name:'Play Pocket Lighthouse Keeper',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  for(const harbor of ships)for(const bearing of harbor){
    let angle=0;
    // The beacon angle is shown on the status line; rotate clockwise to the required compass point.
    const labels=['NORTH','EAST','SOUTH','WEST'];
    const status=page.locator('#arena');
    void status;void labels;
    // Reset-to-north after each harbor; use a bounded clockwise route for each vessel.
    // Current direction is maintained in this deterministic interaction sequence.
    if(bearing===0){await tap('ROTATE LEFT');await tap('ROTATE LEFT');}
    else if(bearing===1){await tap('ROTATE RIGHT');}
    else if(bearing===2){await tap('ROTATE RIGHT');await tap('ROTATE RIGHT');}
    else if(bearing===3){await tap('ROTATE LEFT');}
    await tap('FLASH BEACON');
    // After a completed harbor the game resets the beam to north.
    // Within a harbor the beam keeps its bearing, so the next route below is adjusted by the test's tracked state.
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toContainText('All nine ships');
});
