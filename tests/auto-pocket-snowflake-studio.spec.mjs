import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-snowflake-studio.js', import.meta.url), 'utf8');
const targets = [
  [[1,0,1],[0,1,0],[1,1,0]],
  [[0,1,1],[1,0,1],[0,1,0]],
  [[1,1,0],[1,1,1],[0,0,1]]
];
const radii = [38,70,102];
const angles = [-90,-30,30];

function setup() {
  let metadata, factory;
  const window = { PocketOddities: { register(m,f) { metadata=m; factory=f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const result = { outcome: null };
  const api = {
    state,
    colors: { white:'#fff', yellow:'#ff0' },
    art: Object.fromEntries(['base','R','O','T','L','panel'].map(k=>[k,()=>{}])),
    controls(rows) { api.buttons=rows; },
    addScore(n=1) { state.score += n; },
    beep() {},
    finish(won,message) { state.ended=true; result.outcome={won,message}; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, result, api, game };
}
function tapFacet(game, axis, ring) {
  const a = angles[axis] * Math.PI / 180;
  game.tap(180 + Math.cos(a)*radii[ring], 250 + Math.sin(a)*radii[ring]);
}
function solve(game, pattern) {
  pattern.forEach((row,axis)=>row.forEach((on,ring)=>{ if(on) tapFacet(game,axis,ring); }));
  game.action('submit');
}

test('registers a standalone six-fold symmetry puzzle with thumb controls', () => {
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Snowflake Studio','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['submit','restart']);
  expect(g.state.pattern).toEqual([[0,0,0],[0,0,0],[0,0,0]]);
});
test('mirrors facets across opposite arms and completes all three designs for 300 points', () => {
  const g=setup();
  tapFacet(g.game,0,0);
  expect(g.state.pattern[0][0]).toBe(1);
  tapFacet(g.game,0,0); // Clear the probe facet before solving the reference design.
  expect(g.state.pattern[0][0]).toBe(0);
  solve(g.game,targets[0]);
  expect(g.state.round).toBe(1);
  solve(g.game,targets[1]);
  expect(g.state.round).toBe(2);
  solve(g.game,targets[2]);
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(300);
});
test('incorrect designs accumulate misses and three misses end the session', () => {
  const g=setup();
  g.game.action('submit');
  expect(g.state.misses).toBe(1);
  g.game.action('submit');
  g.game.action('submit');
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.score).toBe(0);
});
test('taps outside the facet points do not change the design', () => {
  const g=setup();
  g.game.tap(12,200);
  expect(g.state.pattern).toEqual([[0,0,0],[0,0,0],[0,0,0]]);
});
test('restart clears facets, misses, score and restores the timer', () => {
  const g=setup();
  solve(g.game,targets[0]);
  g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.pattern).toEqual([[0,0,0],[0,0,0],[0,0,0]]);
  expect(g.state.misses).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.timer).toBe(90);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished crystal design', () => {
  const g=setup();
  g.game.update(90);
  expect(g.state.ended).toBe(true);
  expect(g.result.outcome?.won).toBe(false);
});
test('compact Android touchscreen can build and submit a full design', async ({ page }) => {
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Snowflake Studio');
  await page.getByRole('button',{name:'Play Pocket Snowflake Studio',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Snowflake Studio');
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  if(!box) throw new Error('Game arena was not laid out');
  async function touch(x,y) {
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  }
  for(const [axis,row] of targets[0].entries()) {
    for(const [ring,on] of row.entries()) {
      if(on) {
        const a=angles[axis]*Math.PI/180;
        await touch(180+Math.cos(a)*radii[ring],250+Math.sin(a)*radii[ring]);
      }
    }
  }
  await touch(180,390);
  await expect(page.locator('#score')).toHaveText('100');
});
