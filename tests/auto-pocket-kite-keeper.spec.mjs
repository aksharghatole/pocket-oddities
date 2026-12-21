import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../game-packs/auto-pocket-kite-keeper.js', import.meta.url), 'utf8');
let metadata, factory;
const context = { window: { PocketOddities: { register(meta, create) { metadata = meta; factory = create; } } } };
vm.runInNewContext(source, context);
assert.equal(metadata[0], 'Pocket Kite Keeper');
assert.equal(typeof factory, 'function');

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
  assert.equal(g.controls.length,2);
  g.game.tap(80,250);
  assert.ok(g.state.vx<0,'left-side touch steers left');
  g.game.tap(280,250);
  assert.ok(g.state.vx>0,'right-side touch steers right');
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
  assert.ok(g.finished,'flight should terminate');
  assert.equal(g.finished.won,true);
});
test('losing all hearts ends the flight and restart restores play',()=>{
  const g=makeGame();
  g.state.x=342;g.state.vx=155;
  for(let i=0;i<90&&!g.finished;i++)g.game.update(.05);
  assert.ok(g.finished);
  g.game.action('restart');
  assert.equal(g.state.hearts,3);
  assert.equal(g.state.elapsed,0);
  assert.equal(g.state.ended,false);
});
