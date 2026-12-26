import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-mine-ventilation-operator.js',import.meta.url),'utf8');
const plans=[[2,1,0],[0,2,3],[3,0,1]];

function boot(){
  let metadata,factory,buttons=[];
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {metadata,state,api,game,buttons};
}

function setDamper(g,index,value){
  g.game.action('damper-'+index);
  while(g.state.valves[index]<value)g.game.action('open');
  while(g.state.valves[index]>value)g.game.action('close');
}
function solve(g){
  for(const plan of plans){
    plan.forEach((value,index)=>setDamper(g,index,value));
    g.game.action('test');
  }
}

test('registers seven accessible mine ventilation controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Mine Ventilation Operator');
  expect(g.metadata[1]).toBe('strategy');
  expect(g.buttons.map(row=>row[1])).toEqual(['damper-0','damper-1','damper-2','open','close','test','restart']);
});

test('balances all three workings for a perfect 60 points',()=>{
  const g=boot();solve(g);
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.round).toBe(3);
});

test('rejects an incorrect airflow test without awarding points',()=>{
  const g=boot();g.game.action('test');
  expect(g.state.faults).toBe(1);
  expect(g.state.score).toBe(0);
  expect(g.state.round).toBe(0);
});

test('three unsafe tests suspend the mine shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.api.result.won).toBe(false);
  expect(g.state.faults).toBe(3);
});

test('damper settings stay within the zero to three range',()=>{
  const g=boot();
  g.game.action('close');g.game.action('close');g.game.action('close');
  expect(g.state.valves[0]).toBe(0);
  for(let i=0;i<8;i++)g.game.action('open');
  expect(g.state.valves[0]).toBe(3);
});

test('restart restores the first working and clears faults and score',()=>{
  const g=boot();g.game.action('test');g.game.action('restart');
  expect(g.state.round).toBe(0);
  expect(g.state.faults).toBe(0);
  expect(g.state.valves).toEqual([1,1,1]);
  expect(g.state.score).toBe(0);
  expect(g.state.remaining).toBe(105);
});

test('timeout ends an unfinished ventilation shift',()=>{
  const g=boot();g.game.update(106);
  expect(g.api.result.won).toBe(false);
  expect(g.state.remaining).toBe(0);
});

test('compact Android touchscreen balances all three workings with real taps',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mine Ventilation Operator');
  await page.getByRole('button',{name:'Play Pocket Mine Ventilation Operator',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('DAMPER A');await tap('OPEN VALVE');
  await tap('DAMPER C');await tap('CLOSE VALVE');
  await tap('TEST AIRFLOW');
  await tap('DAMPER A');await tap('CLOSE VALVE');
  await tap('DAMPER B');await tap('OPEN VALVE');
  await tap('DAMPER C');await tap('OPEN VALVE');await tap('OPEN VALVE');
  await tap('TEST AIRFLOW');
  await tap('DAMPER A');await tap('OPEN VALVE');await tap('OPEN VALVE');
  await tap('DAMPER B');await tap('CLOSE VALVE');
  await tap('TEST AIRFLOW');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
