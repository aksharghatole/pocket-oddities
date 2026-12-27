import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-inbox-inspector.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={
    state,
    art:{base(){},R(){},T(){}},
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}
  };
  const game=factory(api);game.init();
  return{game,state,api,metadata};
}
function inspect(g){for(const clue of ['inspect-sender','inspect-link','inspect-message'])g.game.action(clue);}
function solve(g){for(const answer of ['report','safe','report']){inspect(g);g.game.action(answer);}}

test('registers the inbox investigation and six accessible actions',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Inbox Inspector','puzzle']);
  expect(g.api.buttons.map(row=>row[1])).toEqual(['inspect-sender','inspect-link','inspect-message','report','safe','restart']);
  expect(g.state.t).toBe(105);
});
test('requires all three evidence checks before a decision',()=>{
  const g=boot();
  g.game.action('report');
  expect(g.state.round).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.seen).toEqual([false,false,false]);
});
test('correctly handles two phishing messages and one legitimate message for 60 points',()=>{
  const g=boot();solve(g);
  expect(g.api.result.won).toBe(true);
  expect(g.state.round).toBe(2);
  expect(g.state.score).toBe(60);
});
test('three unsafe decisions end the inbox shift',()=>{
  const g=boot();inspect(g);
  for(let i=0;i<3;i++)g.game.action('safe');
  expect(g.state.mistakes).toBe(3);
  expect(g.api.result.won).toBe(false);
});
test('restart clears round, evidence, score, mistakes and timer',()=>{
  const g=boot();inspect(g);g.game.action('report');
  expect(g.state.score).toBe(20);
  g.state.mistakes=2;g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.seen).toEqual([false,false,false]);
  expect(g.state.score).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.t).toBe(105);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished inbox shift',()=>{
  const g=boot();g.game.timeout();
  expect(g.api.result.won).toBe(false);
});
test('unknown actions and repeated evidence checks are harmless',()=>{
  const g=boot();
  expect(()=>g.game.action('unknown')).not.toThrow();
  g.game.action('inspect-sender');g.game.action('inspect-sender');
  expect(g.state.seen).toEqual([true,false,false]);
  expect(g.state.mistakes).toBe(0);
});
test('compact Android touchscreen completes the inbox investigation with touch taps',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Inbox Inspector');
  await page.getByRole('button',{name:'Play Pocket Inbox Inspector',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Inbox Inspector');
  for(const answer of ['REPORT PHISH','MARK SAFE','REPORT PHISH']){
    await page.getByRole('button',{name:'INSPECT SENDER',exact:true}).tap();
    await page.getByRole('button',{name:'INSPECT LINK',exact:true}).tap();
    await page.getByRole('button',{name:'INSPECT MESSAGE',exact:true}).tap();
    await page.getByRole('button',{name:answer,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  expect(errors).toEqual([]);
});
