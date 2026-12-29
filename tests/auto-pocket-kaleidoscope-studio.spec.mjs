import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// Regression suite for the rebased, auto-discovered expansion pack.

const source=readFileSync(new URL('../game-packs/auto-pocket-kaleidoscope-studio.js',import.meta.url),'utf8');
function boot(){
  let metadata, factory, controls=[], outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){controls=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,game,state,controls,outcome:()=>outcome};
}
const solution=[[0,1,2,3],[2,0,3,1],[1,3,0,2]];
function solveRound(g,round){
  for(let i=0;i<4;i++){g.game.action('pigment-'+solution[round][i]);g.game.action('orbit-'+i);}
  g.game.action('check');
}
test('registers a fourfold kaleidoscope with pigment, check and restart controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Kaleidoscope Studio','puzzle']);
  expect(g.controls.map(x=>x[1])).toEqual(['pigment-0','pigment-1','pigment-2','pigment-3','check','restart']);
});
test('solves all three rotational mosaics for exactly 60 points',()=>{
  const g=boot();for(let r=0;r<3;r++)solveRound(g,r);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('a wrong pattern consumes one error but can be corrected',()=>{
  const g=boot();g.game.action('pigment-1');g.game.action('orbit-0');g.game.action('check');
  expect(g.state.errors).toBe(1);expect(g.state.round).toBe(0);
  solveRound(g,0);expect(g.state.round).toBe(1);
});
test('three failed pattern checks end the game',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('check');
  expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('tap maps any mirrored tile to its shared orbit',()=>{
  const g=boot();g.game.action('pigment-2');g.game.tap(60,160);
  expect(g.state.tiles[0]).toBe(2);
  g.game.tap(250,350);expect(g.state.tiles[0]).toBe(2);
});
test('restart restores the first mosaic, timer and score',()=>{
  const g=boot();solveRound(g,0);g.game.update(8);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.tiles).toEqual([-1,-1,-1,-1]);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends the unfinished mosaic and ignores later actions',()=>{
  const g=boot();g.game.update(121);expect(g.outcome()?.won).toBe(false);
  g.game.action('orbit-0');expect(g.state.tiles[0]).toBe(-1);
});
test('compact Android touchscreen completes all three mosaics',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kaleidoscope Studio');
  await page.getByRole('button',{name:'Play Pocket Kaleidoscope Studio',exact:true}).tap();
  const coords=[[85,186],[148,186],[211,186],[148,248]];
  const canvas=page.locator('#arena');
  for(let round=0;round<3;round++){
    for(let i=0;i<4;i++){
      await page.getByRole('button',{name:['MINT','ROSE','GOLD','VIOLET'][solution[round][i]],exact:true}).tap();
      await canvas.scrollIntoViewIfNeeded();
      const box=await canvas.boundingBox();
      await canvas.tap({position:{x:box.width*coords[i][0]/360,y:box.height*coords[i][1]/450}});
    }
    await page.getByRole('button',{name:'CHECK PATTERN',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
