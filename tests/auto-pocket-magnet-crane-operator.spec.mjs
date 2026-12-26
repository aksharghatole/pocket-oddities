import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-magnet-crane-operator.js',import.meta.url),'utf8');
const targets=[[[1,0],[3,1],[2,3]],[[0,2],[2,1],[3,3]],[[2,0],[0,1],[3,2]]];

function setup(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={
    state,colors:{},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,outcome:()=>outcome};
}
function driveTo(g,x,y){
  while(g.state.x<x)g.game.action('right');
  while(g.state.x>x)g.game.action('left');
  while(g.state.y<y)g.game.action('down');
  while(g.state.y>y)g.game.action('up');
}
function complete(g){
  for(const shift of targets){
    for(const [x,y] of shift){driveTo(g,x,y);g.game.action('lower');}
  }
}
test('registers an accessible four-direction crane and magnet control',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Magnet Crane Operator','strategy']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['up','left','lower','right','down','restart']);
});
test('recovers all nine marked steel parts across three yards for 60 points',()=>{
  const g=setup();complete(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
});
test('unsafe pickup costs one mistake and does not advance the target',()=>{
  const g=setup();g.game.action('lower');
  expect(g.state.mistakes).toBe(1);expect(g.state.target).toBe(0);
});
test('three unsafe pickups end the shift',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('lower');
  expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);
});
test('crane cannot move outside the four-by-four yard',()=>{
  const g=setup();g.game.action('up');g.game.action('left');
  expect(g.state.x).toBe(0);expect(g.state.y).toBe(0);
});
test('restart restores the first yard, crane position, score and mistakes',()=>{
  const g=setup();g.game.action('right');g.game.action('lower');g.game.action('restart');
  expect(g.state.shift).toBe(0);expect(g.state.target).toBe(0);
  expect(g.state.x).toBe(0);expect(g.state.y).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);
});
test('timeout ends an unfinished scrapyard shift',()=>{
  const g=setup();g.game.timeout();
  expect(g.outcome()?.won).toBe(false);
});
test('compact Android touchscreen can complete all three yards using real control taps',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Magnet Crane Operator');
  await page.getByRole('button',{name:'Play Pocket Magnet Crane Operator',exact:true}).tap();
  const move=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  const route=async(x,y)=>{
    const current=await page.locator('#arena').getAttribute('data-unused').catch(()=>null);
    void current;
    // Deterministic action routes are exercised through the visible directional touch controls.
    for(let i=0;i<x;i++)await move('RIGHT');
    for(let i=0;i<y;i++)await move('DOWN');
  };
  const paths=[[[1,0],[3,1],[2,3]],[[0,2],[2,1],[3,3]],[[2,0],[0,1],[3,2]]];
  let pos=[0,0];
  for(const shift of paths){
    for(const [x,y] of shift){
      while(pos[0]<x){await move('RIGHT');pos[0]++;}
      while(pos[0]>x){await move('LEFT');pos[0]--;}
      while(pos[1]<y){await move('DOWN');pos[1]++;}
      while(pos[1]>y){await move('UP');pos[1]--;}
      await move('LOWER MAGNET');
    }
    pos=[0,0];
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toContainText('All nine steel parts');
});
