import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-glider-trim-school.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory,result=null;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    colors:{yellow:'#ffe18d',mint:'#79efc4',pink:'#ff9ab0',white:'#f7f7ff',muted:'#9faecc'},
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,result:()=>result};
}
const trim=[['pitch-level','ballast-forward'],['pitch-up','ballast-aft'],['pitch-down','ballast-center']];
function fly(g,choices=trim){for(const pair of choices){for(const action of pair)g.game.action(action);g.game.action('launch');}}

test('registers a three-flight trim strategy with large directional controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Glider Trim School','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['pitch-down','pitch-level','pitch-up','ballast-forward','ballast-center','ballast-aft','launch','restart']);
});
test('correct trim for all three winds earns 60 points and completes flight school',()=>{
  const g=setup();fly(g);
  expect(g.result()?.won).toBe(true);expect(g.state.landed).toBe(3);expect(g.state.score).toBe(60);
});
test('launch requires both pitch and ballast to match the wind',()=>{
  const g=setup();g.game.action('pitch-level');g.game.action('launch');
  expect(g.state.lives).toBe(2);expect(g.state.stage).toBe(0);expect(g.state.score).toBe(0);
});
test('a rough landing keeps the current flight available for re-trimming',()=>{
  const g=setup();g.game.action('pitch-up');g.game.action('ballast-forward');g.game.action('launch');
  expect(g.state.lives).toBe(2);expect(g.state.stage).toBe(0);expect(g.state.landed).toBe(0);
});
test('three rough landings end the flight school',()=>{
  const g=setup();
  for(let i=0;i<3;i++){g.game.action('pitch-up');g.game.action('ballast-aft');g.game.action('launch');}
  expect(g.result()?.won).toBe(false);expect(g.state.lives).toBe(0);
});
test('restart restores trim, score, lives, stage and timer after progress',()=>{
  const g=setup();g.game.action('pitch-level');g.game.action('ballast-forward');g.game.action('launch');g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.landed).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.lives).toBe(3);expect(g.state.t).toBe(110);expect(g.state.ended).toBe(false);
  expect(g.state.pitch).toBe(0);expect(g.state.ballast).toBe(0);
});
test('timeout ends an unfinished flight session',()=>{
  const g=setup();g.game.timeout();expect(g.result()?.won).toBe(false);
});
test('compact Android touchscreen can tune and launch all three flights',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Glider Trim School');
  await page.getByRole('button',{name:'Play Pocket Glider Trim School',exact:true}).tap();
  const choices=[['PITCH LEVEL','BALLAST FORWARD'],['NOSE UP','BALLAST AFT'],['NOSE DOWN','BALLAST CENTER']];
  for(const [pitch,ballast] of choices){
    await page.getByRole('button',{name:pitch,exact:true}).tap();
    await page.getByRole('button',{name:ballast,exact:true}).tap();
    await page.getByRole('button',{name:'FLY',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
