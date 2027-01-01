import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-truss-inspector.js',import.meta.url),'utf8');

function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={
    state,colors:{},
    art:Object.fromEntries(['base','R','O','S','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},
    addScore(value=1){state.score+=value;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{metadata,game,state,buttons:()=>buttons,outcome:()=>outcome};
}

test('registers four accessible member choices and three bridge load tests',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Truss Inspector','puzzle']);
  expect(g.state.t).toBe(110);
  expect(g.buttons().map(row=>row[1])).toEqual(['member-a','member-b','member-c','member-d']);
});

test('identifies the most utilized member on every bridge and earns 60 points',()=>{
  const g=boot();
  g.game.action('member-b');
  expect(g.state.round).toBe(1);
  g.game.action('member-c');
  expect(g.state.round).toBe(2);
  g.game.action('member-b');
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
});

test('three incorrect inspection calls close the bridge',()=>{
  const g=boot();
  g.game.action('member-a');
  g.game.action('member-a');
  g.game.action('member-a');
  expect(g.state.mistakes).toBe(3);
  expect(g.outcome()?.won).toBe(false);
  const score=g.state.score;
  g.game.action('member-b');
  expect(g.state.score).toBe(score);
});

test('restart resets the round, errors, score and timer',()=>{
  const g=boot();
  g.game.action('member-b');
  g.game.init();
  expect(g.state.round).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.t).toBe(110);
});

test('timer expiry ends an unfinished inspection',()=>{
  const g=boot();
  g.game.update(110);
  expect(g.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all three inspections using real taps',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Truss Inspector',exact:true}).tap();
  const choices=page.locator('#game-controls .control-btn');
  await expect(choices).toHaveCount(4);
  await choices.nth(1).tap();
  await expect(choices.nth(2)).toContainText('MEMBER C');
  await choices.nth(2).tap();
  await expect(choices.nth(1)).toContainText('MEMBER B');
  await choices.nth(1).tap();
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-message')).toContainText('Bridge certified');
});
