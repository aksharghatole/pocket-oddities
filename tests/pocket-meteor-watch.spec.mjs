import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../game-packs/auto-pocket-meteor-watch.js', import.meta.url), 'utf8');
function setup() {
  let metadata, factory;
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = { state, art: { base(){}, R(){}, O(){}, L(){}, T(){} }, controls(b){api.buttons=b;},
    addScore(n=1){state.score+=n;}, beep(){}, finish(won,message){state.ended=true;api.result={won,message};} };
  const game = factory(api); game.init(); return {metadata,state,api,game};
}
function spawnMeteor(r) {
  for (let i=0; i<20 && !r.state.meteor; i++) r.game.update(0.05);
  return r.state.meteor;
}
test('registers a touch-first meteor interception game', () => {
  const r=setup();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Meteor Watch','reflex']);
  expect(r.api.buttons.map(b=>b[1])).toEqual(['focus']);
  expect(()=>r.game.draw()).not.toThrow();
});
test('a direct hit intercepts the meteor and awards points', () => {
  const r=setup(); const m=spawnMeteor(r); expect(m).not.toBeNull();
  r.game.tap(m.x,m.y);
  expect(r.state.meteor).toBeNull(); expect(r.state.score).toBe(10);
});
test('empty sky taps do not award points and missed impacts consume shields', () => {
  const r=setup(); const m=spawnMeteor(r); expect(m).not.toBeNull();
  r.game.tap(180,300); expect(r.state.score).toBe(0);
  r.state.meteor.y=364; r.game.update(0.05);
  expect(r.state.shields).toBe(2);
});
test('timeout ends an unfinished watch as a loss', () => {
  const r=setup(); r.game.timeout(); expect(r.api.result.won).toBe(false);
});
test('compact Android touch can intercept a meteor on the canvas', async ({page}) => {
  await page.setViewportSize({width:320,height:680}); await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Meteor Watch');
  await page.getByRole('button',{name:'Play Pocket Meteor Watch',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Meteor Watch');
  const canvas=page.locator('#arena'); await canvas.evaluate(el=>el.scrollIntoView({block:'center'}));
  const box=await canvas.boundingBox();
  await page.getByRole('button',{name:'FOCUS',exact:true}).tap();
  await page.getByRole('button',{name:'FOCUS',exact:true}).tap();
  await page.waitForTimeout(150);
  await canvas.tap({position:{x:box.width*(66/360),y:box.height*0.29}});
  await expect(page.locator('#score')).toHaveText('10');
});
