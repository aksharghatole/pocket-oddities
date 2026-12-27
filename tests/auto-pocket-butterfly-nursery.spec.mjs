import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-butterfly-nursery.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],drawn=[];
  const art=Object.fromEntries(['base','R','O','L','panel'].map(k=>[k,()=>{}]));
  art.T=(...args)=>drawn.push(args);
  const api={state,art,controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,result,buttons,game,drawn};
}
function habitat(g,host,nectar){
  g.game.action('host-'+host);g.game.action('nectar-'+nectar);g.game.action('check');
}
test('registers a butterfly habitat puzzle with staged plant controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Butterfly Nursery','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['host-0','host-1','host-2','host-3','restart']);
});
test('correct host and nectar pairings complete all visitors for 60 points',()=>{
  const g=setup();habitat(g,0,0);habitat(g,1,1);habitat(g,2,2);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);expect(g.result.value.won).toBe(true);
});
test('wrong host or nectar records a miss without advancing',()=>{
  const g=setup();habitat(g,1,0);
  expect(g.state.round).toBe(0);expect(g.state.misses).toBe(1);expect(g.state.phase).toBe('host');
});
test('three mismatched habitats end the shift',()=>{
  const g=setup();habitat(g,1,0);habitat(g,1,0);habitat(g,1,0);
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('player can change either plant before checking',()=>{
  const g=setup();g.game.action('host-0');g.game.action('nectar-1');
  g.game.action('back-nectar');g.game.action('nectar-0');g.game.action('check');
  expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);
});
test('restart restores the first visitor, score, mistakes and timer',()=>{
  const g=setup();habitat(g,0,0);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(100);expect(g.state.t).toBe(100);
});
test('timeout ends an unfinished nursery shift',()=>{
  const g=setup();for(let i=0;i<400;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);expect(g.state.t).toBe(0);
});
test('unknown and post-finish actions do not change progress',()=>{
  const g=setup();g.game.action('unknown');g.game.timeout();g.game.action('host-2');
  expect(g.state.host).toBe(-1);expect(g.state.round).toBe(0);
});
test('draws a compact habitat view without throwing',()=>{
  const g=setup();expect(()=>g.game.draw()).not.toThrow();
  expect(g.drawn.some(x=>x[0]==='CATERPILLAR HOST')).toBe(true);
});
test('320px Android touchscreen completes all three habitats using real taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Butterfly Nursery');
  await page.getByRole('button',{name:'Play Pocket Butterfly Nursery',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Butterfly Nursery');
  for(const [host,nectar] of [[0,0],[1,1],[2,2]]){
    await page.getByRole('button',{name:['Milkweed','Parsley','Oak','Nettle'][host],exact:true}).tap();
    await page.getByRole('button',{name:['Goldenrod','Zinnia','Willow','Lavender'][nectar],exact:true}).tap();
    await page.getByRole('button',{name:'CHECK HABITAT',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});