import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-gem-faceter.js',import.meta.url),'utf8');
const patterns=[[45,60,45],[60,45,75],[30,60,45]];
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(v){api.buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();
  return {metadata,state,api,game};
}
test('registers the faceting game and mobile controls',()=>{
  const r=setup();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Gem Faceter','puzzle']);
  expect(r.api.buttons.map(b=>b[1])).toEqual(['angle-30','angle-45','angle-60','angle-75','cut','restart']);
  expect(()=>r.game.draw()).not.toThrow();
});
test('cuts all nine facets at their target angles and completes the set',()=>{
  const r=setup();
  for(const stone of patterns)for(const angle of stone){r.game.action('angle-'+angle);r.game.action('cut');r.game.draw();}
  expect(r.state.ended).toBe(true);
  expect(r.api.result.won).toBe(true);
  expect(r.state.stone).toBe(3);
  expect(r.state.score).toBeGreaterThanOrEqual(315);
});
test('an incorrect angle records an error without advancing the facet',()=>{
  const r=setup();
  r.game.action('angle-30');r.game.action('cut');
  expect(r.state.errors).toBe(1);
  expect(r.state.facet).toBe(0);
  r.game.action('angle-45');r.game.action('cut');
  expect(r.state.facet).toBe(1);
});
test('three bad cuts end the session',()=>{
  const r=setup();
  r.game.action('angle-30');r.game.action('cut');
  r.game.action('angle-75');r.game.action('cut');
  r.game.action('angle-30');r.game.action('cut');
  expect(r.state.ended).toBe(true);
  expect(r.api.result.won).toBe(false);
});
test('restart resets progress, score, errors and selected angle; timeout fails',()=>{
  const r=setup();
  r.game.action('angle-60');r.game.action('cut');
  r.game.action('restart');
  expect(r.state.stone).toBe(0);expect(r.state.facet).toBe(0);
  expect(r.state.score).toBe(0);expect(r.state.errors).toBe(0);
  expect(r.state.angle).toBe(45);
  r.game.timeout();
  expect(r.api.result.won).toBe(false);
});
test('compact Android touchscreen can cut the first stone',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gem Faceter');
  await page.getByRole('button',{name:'Play Pocket Gem Faceter',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Gem Faceter');
  for(const angle of patterns[0]){
    await page.getByRole('button',{name:angle+'°',exact:true}).tap();
    await page.getByRole('button',{name:'CUT FACET',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('105');
});
