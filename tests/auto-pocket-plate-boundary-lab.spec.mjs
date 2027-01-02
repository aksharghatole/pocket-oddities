import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-plate-boundary-lab.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false,elapsed:0};
  const api={
    state,
    colors:{yellow:'#ffff00',mint:'#00ff00',white:'#ffffff',muted:'#888888',pink:'#ff00ff'},
    art:Object.fromEntries(['base','R','O','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},
    addScore(value=1){state.score+=value;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}

test('registers one puzzle with three boundary choices and restart',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Plate Boundary Lab');
  expect(g.metadata[1]).toBe('puzzle');
  expect(g.buttons().map(row=>row[0])).toEqual(['CONVERGENT','DIVERGENT','TRANSFORM','RESTART']);
  expect(g.state.t).toBe(105);
});
test('three distinct plate-motion cases complete for exactly 60 points',()=>{
  const g=boot();
  g.game.action('convergent');
  expect(g.state.round).toBe(1);
  expect(g.state.score).toBe(20);
  g.game.action('divergent');
  expect(g.state.round).toBe(2);
  expect(g.state.score).toBe(40);
  g.game.action('transform');
  expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('incorrect classifications cost a mark but do not advance the case',()=>{
  const g=boot();
  g.game.action('divergent');
  expect(g.state.round).toBe(0);
  expect(g.state.errors).toBe(1);
  expect(g.state.score).toBe(0);
});
test('three incorrect classifications end the survey',()=>{
  const g=boot();
  g.game.action('transform');
  g.game.action('transform');
  g.game.action('transform');
  expect(g.state.errors).toBe(3);
  expect(g.outcome()?.won).toBe(false);
});
test('timer expires and restart restores the first case',()=>{
  const g=boot();
  g.game.update(106);
  expect(g.outcome()?.won).toBe(false);
  g.game.action('restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.round).toBe(0);
  expect(g.state.errors).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.t).toBe(105);
});
test('drawing presents both plate arrows and the boundary',()=>{
  const g=boot();
  const calls=[];
  const apiArt={base(){},R(...a){calls.push(['R',...a]);},O(...a){calls.push(['O',...a]);},L(...a){calls.push(['L',...a]);},T(...a){calls.push(['T',...a]);}};
  // The renderer is exercised through the same registered factory with instrumented art.
  let factory;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{factory=f;}}}},{timeout:1000});
  const api={state:{score:0,ended:false},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},art:apiArt,controls(){},addScore(){},beep(){},finish(){}};
  const game=factory(api);game.init();game.draw();
  expect(calls.filter(c=>c[0]==='L').length).toBeGreaterThanOrEqual(5);
  expect(calls.some(c=>c[0]==='T'&&c[1]==='BOUNDARY')).toBe(true);
});
test('compact Android touchscreen completes all three classifications',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Plate Boundary Lab');
  await page.getByRole('button',{name:'Play Pocket Plate Boundary Lab',exact:true}).tap();
  await page.getByRole('button',{name:'CONVERGENT',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'DIVERGENT',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button',{name:'TRANSFORM',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
