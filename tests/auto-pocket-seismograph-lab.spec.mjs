import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-seismograph-lab.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],labels=[];
  const art=Object.fromEntries(['base','R','O','L'].map(k=>[k,()=>{}]));
  art.T=(...args)=>labels.push(args);
  const api={state,art,colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#888',pink:'#f0f'},
    controls(rows){buttons.splice(0,buttons.length,...rows);},addScore(n=1){state.score+=n;},
    beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,result,buttons,game,labels};
}
test('registers one standalone puzzle with three accessible region controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Seismograph Lab','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['north','east','south','restart']);
});
test('displays station traces and S-P arrival gaps',()=>{
  const g=setup();g.game.draw();
  expect(g.labels.some(x=>x[0]==='PINE')).toBe(true);
  expect(g.labels.some(x=>x[0]==='2.1s')).toBe(true);
});
test('locates all three epicenters for exactly 60 points',()=>{
  const g=setup();
  for(const region of ['north','east','south'])g.game.action(region);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);
  expect(g.result.value.won).toBe(true);
});
test('wrong regions consume a miss without advancing the tremor',()=>{
  const g=setup();g.game.action('east');
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
  g.game.action('north');expect(g.state.round).toBe(1);
});
test('three incorrect locations end the session',()=>{
  const g=setup();g.game.action('east');g.game.action('south');g.game.action('east');
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('restart restores round, score, misses and timer',()=>{
  const g=setup();g.game.action('north');g.game.action('east');g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.t).toBe(105);
});
test('timeout ends an unfinished monitoring session',()=>{
  const g=setup();for(let i=0;i<420;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('unknown and post-finish actions cannot change the result',()=>{
  const g=setup();g.game.action('unknown');expect(g.state.round).toBe(0);
  g.game.timeout();g.game.action('north');expect(g.state.round).toBe(0);
});
test('Android compact touchscreen can locate all three tremors',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seismograph Lab');
  await page.getByRole('button',{name:'Play Pocket Seismograph Lab'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Seismograph Lab');
  for(const name of ['NORTH RIDGE','EAST VALLEY','SOUTH BASIN'])
    await page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
