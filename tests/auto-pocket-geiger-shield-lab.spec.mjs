import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-geiger-shield-lab.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],labels=[];
  const art=Object.fromEntries(['base','R','O'].map(k=>[k,()=>{}]));
  art.T=(...args)=>labels.push(args);
  const api={state,art,colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#888'},
    controls(rows){buttons.splice(0,buttons.length,...rows);},addScore(n=1){state.score+=n;},
    beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,result,buttons,game,labels};
}
test('registers a distinct shield-selection puzzle with accessible controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Geiger Shield Lab','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['paper','acrylic','lead','restart']);
});
test('shows particle identity and lightest-effective-shield instruction',()=>{
  const g=setup();g.game.draw();
  expect(g.labels.some(x=>x[0]==='ALPHA')).toBe(true);
  expect(g.labels.some(x=>x[0]==='CHOOSE THE LIGHTEST EFFECTIVE SHIELD')).toBe(true);
});
test('selects paper, acrylic and lead in sequence for 60 points',()=>{
  const g=setup();
  for(const shield of ['paper','acrylic','lead'])g.game.action(shield);
  expect(g.state.sample).toBe(3);expect(g.state.score).toBe(60);
  expect(g.result.value.won).toBe(true);
});
test('rejects a shield that is ineffective for the sample',()=>{
  const g=setup();g.game.action('acrylic');
  expect(g.state.misses).toBe(1);expect(g.state.sample).toBe(0);
});
test('rejects a heavier-than-needed shield',()=>{
  const g=setup();g.game.action('lead');
  expect(g.state.misses).toBe(1);expect(g.state.score).toBe(0);
});
test('three incorrect shielding choices end the lab',()=>{
  const g=setup();g.game.action('acrylic');g.game.action('lead');g.game.action('lead');
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('restart resets samples, score, mistakes and timer',()=>{
  const g=setup();g.game.action('paper');g.game.action('restart');
  expect(g.state.sample).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(105);
});
test('timeout ends an unfinished training session',()=>{
  const g=setup();for(let i=0;i<420;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('unknown and post-finish actions cannot change progress',()=>{
  const g=setup();g.game.action('unknown');expect(g.state.sample).toBe(0);
  g.game.timeout();g.game.action('paper');expect(g.state.sample).toBe(0);
});
test('compact Android touchscreen completes all three shielding rounds',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Geiger Shield Lab');
  await page.getByRole('button',{name:'Play Pocket Geiger Shield Lab'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Geiger Shield Lab');
  for(const shield of ['PAPER','ACRYLIC','LEAD'])
    await page.getByRole('button',{name:shield,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
