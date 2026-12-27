import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-timeline-tactician.js',import.meta.url),'utf8');
function start(){
  let factory,metadata;
  const window={PocketOddities:{register:(meta,fn)=>{metadata=meta;factory=fn;}}};
  vm.runInNewContext(src,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){},S(){}},controls(items){api.buttons=items;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
  const game=factory(api);game.init();
  return{game,state,api,metadata};
}
function solveRound(g,slot,moves){
  g.game.action('select-'+slot);
  for(let i=0;i<moves;i++)g.game.action('earlier');
  g.game.action('check');
}
test('Timeline Tactician registers accessible controls and restores all three archives',()=>{
  const g=start();
  expect(g.metadata[0]).toBe('Pocket Timeline Tactician');
  expect(g.api.buttons).toHaveLength(7);
  solveRound(g,2,2);
  expect(g.state.round).toBe(1);
  solveRound(g,1,1);
  expect(g.state.round).toBe(2);
  // Third archive starts [2,1,0]. Move item 0 to the front, then item 1 ahead of item 2.
  g.game.action('select-2');
  g.game.action('earlier');
  g.game.action('earlier');
  g.game.action('select-2');
  g.game.action('earlier');
  g.game.action('check');
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
});
test('Timeline Tactician rejects unsorted timelines and ends after three misfiles',()=>{
  const g=start();
  for(let i=0;i<3;i++)g.game.action('check');
  expect(g.state.misses).toBe(3);
  expect(g.api.result.won).toBe(false);
});
test('Timeline Tactician can reset a rearrangement without losing a life',()=>{
  const g=start();
  g.game.action('select-2');g.game.action('earlier');g.game.action('reset');
  expect(Array.from(g.state.order)).toEqual([1,2,0]);
  expect(g.state.misses).toBe(0);
});
test('Timeline Tactician handles timeout and ignores unknown actions',()=>{
  const g=start();
  g.game.action('unknown-action');
  expect(g.state.ended).toBe(false);
  g.game.timeout();
  expect(g.api.result.won).toBe(false);
});
test('Timeline Tactician supports a complete compact Android touch playthrough',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Timeline Tactician');
  await page.getByRole('button',{name:'Play Pocket Timeline Tactician',exact:true}).tap();
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  async function tapCard(slot){
    await canvas.tap({position:{x:box.width*180/360,y:box.height*[157,251,345][slot]/450}});
  }
  const earlier=page.getByRole('button',{name:'EARLIER',exact:true});
  const check=page.getByRole('button',{name:'CHECK ORDER',exact:true});
  await tapCard(2);await earlier.tap();await earlier.tap();await check.tap();
  await tapCard(1);await earlier.tap();await check.tap();
  await tapCard(2);await earlier.tap();await earlier.tap();
  await tapCard(2);await earlier.tap();await check.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
