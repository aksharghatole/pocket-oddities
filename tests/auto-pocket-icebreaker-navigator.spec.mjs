import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-icebreaker-navigator.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){},controls(){}};
  const game=factory(api);game.init();
  return {state,game,api,metadata};
}

test('Icebreaker Navigator reaches all three beacons and awards 60 points',()=>{
  const g=createGame();
  expect(g.metadata[0]).toBe('Pocket Icebreaker Navigator');
  for(const move of ['north','east','east','east','east','south','east','east','east','east','north','north','north','north','south','south','south','south','east','east','east','east']){
    g.game.action(move);
  }
  expect(g.api.result?.won).toBe(true);
  expect(g.state.score).toBe(60);
});

test('Icebreaker Navigator records three ice strikes and ends the voyage',()=>{
  const g=createGame();
  g.game.action('east');g.game.action('east');g.game.action('east');
  expect(g.state.strikes).toBe(3);
  expect(g.api.result?.won).toBe(false);
});

test('Icebreaker Navigator rejects chart-edge moves without a hull strike',()=>{
  const g=createGame();
  g.game.action('west');
  expect(g.state.x).toBe(0);
  expect(g.state.strikes).toBe(0);
});

test('Icebreaker Navigator supports 320px Android touch controls through the launcher',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Icebreaker Navigator');
  await page.getByRole('button',{name:'Play Pocket Icebreaker Navigator',exact:true}).tap();
  for(const name of ['NORTH','EAST','EAST','EAST','EAST','SOUTH','EAST','EAST','EAST','EAST','NORTH','NORTH','NORTH','NORTH','SOUTH','SOUTH','SOUTH','SOUTH','EAST','EAST','EAST','EAST']){
    await page.getByRole('button',{name,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
