import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-lint-lasso.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,buttons;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={};
  const noop=()=>{};
  const api={
    state,
    colors:{pink:'#f589ac',mint:'#79efc4',yellow:'#ffe18d',purple:'#aa98ff',blue:'#91baff',white:'#f7f7ff',muted:'#9faecc'},
    art:{base:noop,R:noop,O:noop,S:noop,L:noop,T:noop,panel:noop},
    controls(value){buttons=value;},
    beep:noop,
    addScore(amount=1){state.score+=amount;},
    finish(won,message){state.ended=true;result.won=won;result.message=message;}
  };
  const game=factory(api);
  game.init();
  return{game,state,result,metadata,buttons};
}
function loop(game,x,y,radius=20,steps=20){
  for(let i=0;i<steps;i++){
    const angle=2*Math.PI*i/steps;
    const point={x:x+Math.cos(angle)*radius,y:y+Math.sin(angle)*radius};
    if(i===0)game.down(point.x,point.y);else game.move(point.x,point.y);
  }
  game.up();
}
test('registers a one-finger lasso game with no extra controls',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Lint Lasso');
  expect(run.metadata[1]).toBe('reflex');
  expect(run.buttons).toEqual([]);
});
test('closed loops around each drifting bunny clear the basket and win',()=>{
  const run=create();
  for(const [x,y] of [[70,151],[176,151],[278,159],[111,294],[246,313]])loop(run.game,x,y);
  expect(run.state.score).toBe(5);
  expect(run.state.captured).toBe(5);
  expect(run.result.won).toBe(true);
});
test('an open drag registers a snag without capturing a bunny',()=>{
  const run=create(),cx=70,cy=151,radius=22;
  for(let i=0;i<=12;i++){
    const angle=Math.PI*i/12;
    const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius;
    if(i===0)run.game.down(x,y);else run.game.move(x,y);
  }
  run.game.up();
  expect(run.state.misses).toBe(1);
  expect(run.state.captured).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.ended).toBeFalsy();
});
test('three empty loops end the round as a loss',()=>{
  const run=create();
  for(let i=0;i<3;i++)loop(run.game,180,225,28);
  expect(run.state.misses).toBe(3);
  expect(run.result.won).toBe(false);
  expect(run.result.message).toContain('Three snags');
});
