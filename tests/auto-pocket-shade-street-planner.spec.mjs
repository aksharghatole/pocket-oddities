import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-shade-street-planner.js',import.meta.url),'utf8');
const targets=[[0,4,8],[1,3,5],[2,4,6]];
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],drawn=[];
  const art=Object.fromEntries(['base','R','O','panel'].map(k=>[k,()=>{}]));
  art.T=(...args)=>drawn.push(args);
  const api={state,art,controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,result,buttons,game,drawn};
}
function solve(g,indices){
  for(const index of indices)g.game.action('zone'+index);
  g.game.action('check');
}
test('registers a shade-placement strategy with nine touch zones',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Shade Street Planner','strategy']);
  expect(g.buttons).toHaveLength(12);
  expect(g.buttons.slice(0,9).map(x=>x[1])).toEqual(Array.from({length:9},(_,i)=>'zone'+i));
});
test('shows all nine temperatures and the current neighborhood',()=>{
  const g=setup();g.game.draw();
  expect(g.drawn.some(x=>x[0]==='MARKET STREET')).toBe(true);
  expect(g.drawn.some(x=>x[0]==='44°C')).toBe(true);
  expect(g.drawn.some(x=>x[0]==='ZONE 9')).toBe(true);
});
test('cools all three neighborhoods for exactly 60 points',()=>{
  const g=setup();for(const round of targets)solve(g,round);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);
  expect(g.result.value.won).toBe(true);
});
test('rejects an incorrect plan and allows the player to clear or retry',()=>{
  const g=setup();solve(g,[0,1,2]);
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
  solve(g,targets[0]);expect(g.state.round).toBe(1);
});
test('three incorrect plans end the session',()=>{
  const g=setup();for(let i=0;i<3;i++)solve(g,[0,1,2]);
  expect(g.state.misses).toBe(3);expect(g.result.value.won).toBe(false);
});
test('selection is limited to three zones and clear restores the board',()=>{
  const g=setup();for(let i=0;i<9;i++)g.game.action('zone'+i);
  expect(g.state.selected).toHaveLength(3);
  g.game.action('clear');expect(g.state.selected).toEqual([]);
  g.game.action('unknown');expect(g.state.misses).toBe(0);
});
test('restarting restores the first neighborhood, score, timer and mistakes',()=>{
  const g=setup();solve(g,targets[0]);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(105);
  expect(g.state.selected).toEqual([]);
});
test('timeout ends an unfinished city survey',()=>{
  const g=setup();for(let i=0;i<420;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('post-finish actions cannot modify the completed plan',()=>{
  const g=setup();g.game.timeout();g.game.action('zone0');
  expect(g.state.selected).toEqual([]);
});
test('compact Android touchscreen completes all three street plans',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Shade Street Planner');
  await page.getByRole('button',{name:'Play Pocket Shade Street Planner',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Shade Street Planner');
  for(const index of targets.flat()){
    await page.getByRole('button',{name:'ZONE '+(index+1),exact:true}).tap();
    if([8,5,4].includes(index))await page.getByRole('button',{name:'CHECK SHADE',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
