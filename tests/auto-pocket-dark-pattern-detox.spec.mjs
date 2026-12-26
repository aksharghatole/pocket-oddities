import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-dark-pattern-detox.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,buttons;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={};
  const noop=()=>{};
  const api={
    state,
    colors:{pink:'#f589ac',mint:'#79efc4',yellow:'#ffe18d',purple:'#aa98ff',blue:'#91baff',white:'#f7f7ff',muted:'#9faecc'},
    art:{base:noop,R:noop,O:noop,L:noop,T:noop,panel:noop},
    controls(value){buttons=value;},
    beep:noop,
    addScore(amount=1){state.score+=amount;},
    finish(won,message){state.ended=true;result.won=won;result.message=message;}
  };
  const game=factory(api);
  game.init();
  return{game,state,result,metadata,buttons};
}
test('registers the dark-pattern escape game without tiny control buttons',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Dark Pattern Detox');
  expect(run.metadata[1]).toBe('weird');
  expect(run.buttons).toEqual([]);
});
test('honest choices clear all screens and require disabling the prechecked extra',()=>{
  const run=create();
  run.game.tap(180,302); // essential cookies
  run.game.tap(180,338); // remain basic
  run.game.tap(180,338); // no newsletter
  run.game.tap(180,338); // cancel trial
  run.game.tap(180,342); // continuing too early is a snag
  expect(run.state.misses).toBe(1);
  run.game.tap(180,277); // turn off delivery coverage
  run.game.tap(180,342); // continue without it
  run.game.tap(180,338); // confirm cancellation
  expect(run.state.score).toBe(6);
  expect(run.state.round).toBe(6);
  expect(run.result.won).toBe(true);
});
test('three tempting choices end the run without awarding progress',()=>{
  const run=create();
  for(let i=0;i<3;i++)run.game.tap(180,249); // accept all
  expect(run.state.misses).toBe(3);
  expect(run.state.score).toBe(0);
  expect(run.result.won).toBe(false);
});
test('timeout has a clean failure path',()=>{
  const run=create();
  run.game.timeout();
  expect(run.result.won).toBe(false);
  expect(run.result.message).toContain('timer ran out');
});
