import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-thermal-courier.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, buttons;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 }, result = { outcome: null };
  const api = {
    state,
    colors: { yellow:'#ffe18d', mint:'#79efc4', white:'#f7f7ff', muted:'#9faecc' },
    art: { base(){}, R(){}, O(){}, T(){}, L(){}, panel(){} },
    controls(v){ buttons=v; }, beep(){}, addScore(n=1){ state.score+=n; },
    finish(won,message){ state.ended=true; result.outcome={won,message}; }
  };
  const game = factory(api); game.init();
  return { game,state,result,metadata,buttons };
}
function complete(run) {
  const g=run.game;
  // Vaccine: cool after stops 1 and 2; gelato and orchid: wrap, then cool before the final warm road.
  g.action('drive');g.action('cool');g.action('drive');g.action('cool');g.action('drive');
  g.action('drive');g.action('wrap');g.action('drive');g.action('cool');g.action('drive');
  g.action('drive');g.action('wrap');g.action('drive');g.action('cool');g.action('drive');
}

test('registers a touch-sized three-parcel cold-chain route',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Thermal Courier');
  expect(run.metadata[1]).toBe('strategy');
  expect(run.buttons.map(button=>button[0])).toEqual(['COOL','WRAP','DRIVE']);
});

test('coolant and insulation preserve all three cargo windows',()=>{
  const run=create();complete(run);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBe(3);
  expect(run.state.coolant).toBe(4);
  expect(run.state.wraps).toBe(1);
});

test('driving hot cargo spoils the shipment immediately',()=>{
  const run=create();run.game.action('drive');run.game.action('drive');
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.note).toContain('Too warm');
});

test('coolant cannot push a parcel below its safe band',()=>{
  const run=create();run.game.action('cool');
  expect(run.state.temp).toBe(1);
  expect(run.state.coolant).toBe(6);
});

test('compact Android players can complete the first delivery with touch buttons',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Thermal Courier');
  await page.getByRole('button',{name:'Play Pocket Thermal Courier',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Thermal Courier');
  await page.getByRole('button',{name:'DRIVE',exact:true}).tap();
  await page.getByRole('button',{name:'COOL',exact:true}).tap();
  await page.getByRole('button',{name:'DRIVE',exact:true}).tap();
  await page.getByRole('button',{name:'COOL',exact:true}).tap();
  await page.getByRole('button',{name:'DRIVE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('1');
});
