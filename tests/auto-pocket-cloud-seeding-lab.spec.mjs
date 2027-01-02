import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cloud-seeding-lab.js',import.meta.url),'utf8');
function boot(){
  let metadata,buttons=[],result=null,factory;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,buttons,game,state,result:()=>result};
}
function answer(g,n){g.game.action('seed-'+n);}
test('registers one cloud-treatment strategy with four accessible controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Cloud Seeding Lab','strategy']);
  expect(g.buttons.map(x=>x[1])).toEqual(['seed-0','seed-1','seed-2','restart']);
  expect(g.state.timer).toBe(110);
});
test('completes all three fictional cloud briefings for exactly 60 points',()=>{
  const g=boot();answer(g,0);answer(g,1);answer(g,2);
  expect(g.state.job).toBe(3);expect(g.state.score).toBe(60);expect(g.result()?.won).toBe(true);
});
test('wrong treatment is rejected without advancing the briefing',()=>{
  const g=boot();answer(g,1);
  expect(g.state.job).toBe(0);expect(g.state.misses).toBe(1);
  answer(g,0);expect(g.state.job).toBe(1);expect(g.state.score).toBe(20);
});
test('three incorrect decisions end the shift',()=>{
  const g=boot();answer(g,1);answer(g,2);answer(g,2);
  expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
});
test('restart resets progress, errors, score and timer',()=>{
  const g=boot();answer(g,0);g.game.update(12);answer(g,2);g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.misses).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.timer).toBe(110);
});
test('timeout ends the session and prevents further answers',()=>{
  const g=boot();g.game.update(111);answer(g,0);
  expect(g.result()?.won).toBe(false);expect(g.state.job).toBe(0);
});
test('finished session ignores additional treatment actions',()=>{
  const g=boot();answer(g,0);answer(g,1);answer(g,2);answer(g,0);
  expect(g.state.job).toBe(3);expect(g.state.score).toBe(60);
});
test('320px Android touchscreen completes all cloud briefings using actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cloud Seeding Lab');
  await page.getByRole('button',{name:'Play Pocket Cloud Seeding Lab',exact:true}).tap();
  for(const name of ['SILVER IODIDE','DRY ICE','NO SEEDING'])await page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
