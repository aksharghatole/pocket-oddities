import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lichen-detective.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory,result=null;
  const state={score:0,ended:false};
  const api={
    state,art:Object.fromEntries(['base','R','O','S','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{metadata,game,state,api,result:()=>result};
}
test('registers the field survey and accessible thumb controls',()=>{
  const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Lichen Detective','puzzle']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['crustose','foliose','fruticose','none','restart']);
});
test('identifies all three growth forms for exactly 60 points',()=>{
  const g=setup();g.game.action('crustose');g.game.action('foliose');g.game.action('fruticose');
  expect(g.state.sample).toBe(3);expect(g.state.score).toBe(60);expect(g.result()?.won).toBe(true);
});
test('wrong identification records a miss without advancing',()=>{
  const g=setup();g.game.action('foliose');
  expect(g.state.errors).toBe(1);expect(g.state.sample).toBe(0);expect(g.state.score).toBe(0);
});
test('three wrong calls end the survey',()=>{
  const g=setup();g.game.action('none');g.game.action('none');g.game.action('none');
  expect(g.state.errors).toBe(3);expect(g.result()?.won).toBe(false);
});
test('restart resets progress, misses, score and timer',()=>{
  const g=setup();g.game.action('crustose');g.game.action('none');g.game.action('restart');
  expect(g.state.sample).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.remaining).toBe(100);expect(g.state.ended).toBe(false);
});
test('unknown actions and post-finish actions do not change state',()=>{
  const g=setup();g.game.action('bogus');expect(g.state.errors).toBe(0);
  g.game.timeout();g.game.action('crustose');expect(g.state.sample).toBe(0);
});
test('timeout and elapsed field time end an unfinished survey',()=>{
  const a=setup();a.game.timeout();expect(a.result()?.won).toBe(false);
  const b=setup();b.game.update(101);expect(b.result()?.won).toBe(false);
});
test('compact Android touchscreen completes all three field samples with real taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lichen Detective');
  await page.getByRole('button',{name:'Play Pocket Lichen Detective',exact:true}).tap();
  await page.getByRole('button',{name:'CRUSTOSE',exact:true}).tap();
  await page.getByRole('button',{name:'FOLIOSE',exact:true}).tap();
  await page.getByRole('button',{name:'FRUTICOSE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
