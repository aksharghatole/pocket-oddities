import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-robot-rehearsal.js',import.meta.url),'utf8');
const routes=[
  ['up','up','right','right','right','right','down','down'],
  ['up','right','right','right','right','up','up','up'],
  ['down','down','down','right','right','right','right','down']
];

function createGame(){
  let factory,metadata;
  const window={PocketOddities:{register:(meta,make)=>{metadata=meta;factory=make;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,colors:{},helpers:{},
    art:{base(){},R(...args){result.draws.push(['R',...args]);},O(){},L(){},T(){}},
    controls(value){result.buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;
  result.game=factory(api);
  result.state=state;
  result.game.init();
  return result;
}

function program(run,commands){
  for(const command of commands)run.game.action(command);
  run.game.action('run');
  for(let i=0;i<commands.length+1&&run.state.running;i++)run.game.update(.2);
}

test('Pocket Robot Rehearsal programs and runs all three routes',()=>{
  const run=createGame();
  expect(run.metadata[0]).toBe('Pocket Robot Rehearsal');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.result.buttons.map(button=>button[1])).toEqual(['up','down','left','right','undo','clear','run']);
  run.game.draw();
  expect(run.result.draws.filter(draw=>draw[0]==='R'&&draw[3]===42).length).toBeGreaterThan(0);
  for(let i=0;i<routes.length;i++){
    program(run,routes[i]);
    if(i<routes.length-1)expect(run.state.level).toBe(i+2);
  }
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBeGreaterThan(0);
});

test('Pocket Robot Rehearsal loses batteries on collisions and resets cleanly',()=>{
  const run=createGame();
  for(let attempt=0;attempt<3;attempt++){
    run.game.action('right');run.game.action('right');run.game.action('run');
    run.game.update(.4);
    if(attempt<2)expect(run.state.lives).toBe(2-attempt);
  }
  expect(run.result.outcome?.won).toBe(false);
  expect(run.result.outcome?.message).toContain('batteries');
  run.state.ended=false;
  run.game.init();
  expect(run.state.level).toBe(1);
  expect(run.state.lives).toBe(3);
  expect(run.state.program).toEqual([]);
  expect(run.state.ended).toBe(false);
});

test('Pocket Robot Rehearsal completes every floor through Android touch controls',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Robot Rehearsal');
  await page.getByRole('button',{name:'Play Pocket Robot Rehearsal',exact:true}).tap();
  const press=async name=>page.getByRole('button',{name,exact:true}).tap();
  for(const route of routes){
    for(const direction of route)await press(direction.toUpperCase());
    await press('RUN');
    await page.waitForTimeout(1750);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three routes rehearsed');
  expect(errors).toEqual([]);
});
