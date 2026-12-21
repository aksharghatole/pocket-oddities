import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../game-packs/auto-pocket-kite-keeper.js', import.meta.url), 'utf8');
let metadata, factory;
const context = { window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } } };
vm.runInNewContext(source, context);
expect(metadata[0]).toBe('Pocket Kite Keeper');
expect(typeof factory).toBe('function');

function makeGame() {
  const state = {};
  const controls = [];
  let score = 0, finished = null;
  const api = {
    state, colors: { yellow:'#fff', mint:'#0f0', white:'#fff', muted:'#aaa', red:'#f00' },
    helpers: { clamp:(v,a,b)=>Math.max(a,Math.min(b,v)) },
    art: Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls: rows => controls.push(...rows),
    addScore: n => { score += n ?? 1; },
    finish: (won,msg) => { finished={won,msg}; },
    beep:()=>{}
  };
  const game=factory(api);game.init();
  return {game,state,controls,get score(){return score;},get finished(){return finished;}};
}

test('registers a complete three-flight game with touch steering',()=>{
  const g=makeGame();
  expect(g.controls.length).toBe(2);
  g.game.tap(80,250);
  expect(g.state.vx).toBeLessThan(0);
  g.game.tap(280,250);
  expect(g.state.vx).toBeGreaterThan(0);
});
test('survives all flights and finishes successfully',()=>{
  const g=makeGame();
  // Keep the kite centered by applying alternating steering impulses.
  for(let i=0;i<720&&!g.finished;i++){
    const stage=Math.min(2,Math.floor(g.state.elapsed/12));
    const lane=180+Math.sin(g.state.elapsed*(.48+stage*.13))*58+Math.sin(g.state.elapsed*.91+stage)*18;
    if(g.state.x<lane-8)g.game.action('right');
    else if(g.state.x>lane+8)g.game.action('left');
    g.game.update(.05);
  }
  expect(g.finished).toBeTruthy();
  expect(g.finished.won).toBe(true);
});
test('losing all hearts ends the flight and restart restores play',()=>{
  const g=makeGame();
  g.state.x=342;g.state.vx=155;
  for(let i=0;i<90&&!g.finished;i++)g.game.update(.05);
  expect(g.finished).toBeTruthy();
  g.game.action('restart');
  expect(g.state.hearts).toBe(3);
  expect(g.state.elapsed).toBe(0);
  expect(g.state.ended).toBe(false);
});

test('Pocket Kite Keeper accepts compact Android touch controls', async ({page}) => {
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kite Keeper');
  await page.getByRole('button',{name:'Play Pocket Kite Keeper',exact:true}).tap();
  await expect(page.locator('#arena')).toBeVisible();
  await page.getByRole('button',{name:'◀ LEFT'}).tap();
  await page.getByRole('button',{name:'RIGHT ▶'}).tap();
  await expect(page.locator('#game-controls')).toContainText('LEFT');
});
