import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kiln-keeper.js',import.meta.url),'utf8');
const recipes=[{peak:980,soak:2,safe:200},{peak:1220,soak:3,safe:150},{peak:1280,soak:4,safe:100}];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const result={outcome:null,draws:[]};
  const api={state,colors:{white:'#fff',yellow:'#ff0',mint:'#0f0'},art:{base(){},R(...a){result.draws.push(a);},O(){},T(...a){result.draws.push(a);}},controls(v){buttons=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  result.game=factory(api);result.state=state;result.metadata=metadata;result.buttons=()=>buttons;result.result=result;return result;
}
function solve(g,r){
  g.game.action('hot');g.game.action('hot');
  for(let i=0;i<r.soak;i++)g.game.action('soak');
  while(g.state.temp>r.safe)g.game.action('cool');
  g.game.action('fire');
}
test('registers the kiln controls and completes all three firing curves for 60 points',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Kiln Keeper');
  expect(g.state.t).toBe(120);
  recipes.forEach(r=>solve(g,r));
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.completed).toEqual([true,true,true]);
  g.game.draw();expect(g.result.draws.length).toBeGreaterThan(0);
});
test('rejects an incorrect peak, premature soak and unsafe unloading',()=>{
  const g=createGame();g.game.init();
  g.game.action('soak');g.game.action('fire');g.game.action('cool');
  expect(g.state.faults).toBe(3);
  expect(g.result.outcome?.won).toBe(false);
});
test('temperature stays bounded and restart clears a failed firing',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<100;i++)g.game.action('hot');
  expect(g.state.temp).toBe(1320);
  for(let i=0;i<100;i++)g.game.action('cold');
  expect(g.state.temp).toBe(700);
  g.game.action('soak');g.game.action('soak');
  g.game.action('restart');
  expect(g.state.ended).toBe(false);expect(g.state.temp).toBe(960);
  expect(g.state.faults).toBe(0);expect(g.state.score).toBe(0);
});
test('timeout ends an unfinished firing and post-finish actions are ignored',()=>{
  const g=createGame();g.game.init();g.game.timeout();
  expect(g.result.outcome?.won).toBe(false);
  const temp=g.state.temp;g.game.action('hot');expect(g.state.temp).toBe(temp);
});
test('320px Android touchscreen completes all three ceramic firings',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kiln Keeper');
  await page.getByRole('button',{name:'Play Pocket Kiln Keeper',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  const tap=async(index)=>controls.nth(index).tap();
  for(const r of recipes){
    await tap(0);await tap(0);
    for(let i=0;i<r.soak;i++)await tap(2);
    let temp=r.peak;while(temp>r.safe){await tap(3);temp-=100;}
    await tap(4);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
