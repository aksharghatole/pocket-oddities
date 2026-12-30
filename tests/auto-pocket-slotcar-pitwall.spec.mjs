import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-slotcar-pitwall.js',import.meta.url),'utf8');
const targets=[[1,2,3],[1,2,3],[1,2,3]];
function boot(){
  let metadata,factory,result,buttons=[];
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();
  return{metadata,state,game,buttons:()=>buttons,result:()=>result};
}
function runLap(game,target){for(const pace of target){game.action('throttle-'+pace);game.action('commit');}}
test('registers the slotcar championship and touch-sized controls',()=>{
  const r=boot();r.game.draw();
  expect(r.metadata.slice(0,2)).toEqual(['Pocket Slotcar Pitwall','strategy']);
  expect(r.buttons().map(x=>x[1])).toEqual(['throttle-1','throttle-2','throttle-3','commit','restart']);
  expect(r.state.t).toBe(110);
});
test('three clean laps award 60 points and finish the race',()=>{
  const r=boot();targets.forEach(t=>runLap(r.game,t));
  expect(r.state.score).toBe(60);expect(r.result().won).toBe(true);
});
test('wrong throttle costs a fault without advancing the sector',()=>{
  const r=boot();r.game.action('throttle-3');r.game.action('commit');
  expect(r.state.faults).toBe(1);expect(r.state.sector).toBe(0);
  r.game.action('throttle-1');r.game.action('commit');
  expect(r.state.sector).toBe(1);
});
test('three faults end the race',()=>{
  const r=boot();for(let i=0;i<3;i++){r.game.action('throttle-3');r.game.action('commit');}
  expect(r.state.faults).toBe(3);expect(r.result().won).toBe(false);
});
test('restart clears lap progress, faults, score and timer',()=>{
  const r=boot();runLap(r.game,targets[0]);r.game.action('throttle-3');r.game.action('commit');
  r.game.action('restart');
  expect(r.state.lap).toBe(0);expect(r.state.sector).toBe(0);expect(r.state.faults).toBe(0);
  expect(r.state.score).toBe(0);expect(r.state.t).toBe(110);expect(r.state.ended).toBe(false);
});
test('timeout ends an unfinished race',()=>{
  const r=boot();r.game.update(111);expect(r.result().won).toBe(false);
});
test('compact Android touchscreen completes all nine sectors',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Slotcar Pitwall');
  await page.getByRole('button',{name:'Play Pocket Slotcar Pitwall',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Slotcar Pitwall');
  const pace=async(n)=>page.getByRole('button',{name:['COAST','CRUISE','BOOST'][n-1],exact:true}).tap();
  const commit=()=>page.getByRole('button',{name:'COMMIT SECTOR',exact:true}).tap();
  for(const lap of targets)for(const n of lap){await pace(n);await commit();}
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
