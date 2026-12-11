import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-palette-lab.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,buttons;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={};
  const noop=()=>{};
  const api={state,colors:{white:'#fff',mint:'#0f0',blue:'#00f',pink:'#f00',yellow:'#ff0',muted:'#aaa'},art:{base:noop,R:noop,O:noop,S:noop,T:noop,panel:noop},controls(value){buttons=value;},beep:noop,addScore(amount=1){state.score+=amount;},finish(won,message){state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);
  game.init();
  return{game,state,result,metadata,buttons};
}
test('registers a touch-sized three-channel palette puzzle',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Palette Lab');
  expect(run.buttons.map(button=>button[0])).toEqual(['R −','R +','G −','G +','B −','B +','LOCK MIX']);
});
test('four exact recipes earn a clean win',()=>{
  const run=create();
  const starts=[[40,60,60],[80,20,80],[60,80,20],[20,20,40]];
  const targets=[[80,40,60],[20,100,40],[100,20,80],[40,60,100]];
  for(let round=0;round<4;round++){
    for(let channel=0;channel<3;channel++)while(run.state.mix[channel]!==targets[round][channel]){
      const direction=run.state.mix[channel]<targets[round][channel]?'+':'-';
      run.game.action('rgb'[channel]+direction);
    }
    run.game.action('lock');
  }
  expect(run.state).toMatchObject({round:4,badLocks:0,score:100});
  expect(run.result).toMatchObject({won:true});
});
test('three wrong locks end the run while a wrong lock can be corrected',()=>{
  const run=create();
  run.game.action('lock');
  expect(run.state.badLocks).toBe(1);
  run.game.action('r+');run.game.action('r+');run.game.action('r+');run.game.action('r+');
  run.game.action('g-');run.game.action('g-');
  run.game.action('lock');
  expect(run.state.round).toBe(1);
  const fail=create();
  fail.game.action('lock');fail.game.action('lock');fail.game.action('lock');
  expect(fail.result.won).toBe(false);
});
test('canvas input and timeout are handled',()=>{
  const run=create();
  run.game.tap(30,345);run.game.tap(30,345);
  expect(run.state.mix[0]).toBe(60);
  run.state.t=0.05;run.game.update?.(0.1);
  run.game.timeout();
  expect(run.result.won).toBe(false);
  expect(run.result.message).toContain('timer');
});
test('Android touch controls match four recipes, restart, and recover from a failed batch',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Palette Lab');
  await page.getByRole('button',{name:'Play Pocket Palette Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Palette Lab');
  const targets=[[80,40,60],[20,100,40],[100,20,80],[40,60,100]];
  const starts=[[40,60,60],[80,20,80],[60,80,20],[20,20,40]];
  const labels=['R','G','B'];
  async function change(start,target){
    for(let channel=0;channel<3;channel++){
      const direction=target[channel]>start[channel]?'+':'−';
      const button=page.getByRole('button',{name:`${labels[channel]} ${direction}`,exact:true});
      for(let taps=0;taps<Math.abs(target[channel]-start[channel])/10;taps++)await button.tap();
    }
    await page.getByRole('button',{name:'LOCK MIX',exact:true}).tap();
  }
  await change(starts[0],targets[0]);
  await change(starts[1],targets[1]);
  await change(starts[2],targets[2]);
  await change(starts[3],targets[3]);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'LOCK MIX',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
