import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-firehouse-dispatch.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,beeps:[]};
  const api={
    state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:{base(){},R(){},O(){},T(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(frequency){result.beeps.push(frequency);}
  };
  result.metadata=metadata;
  result.game=factory(api);
  result.state=state;
  result.buttons=()=>buttons;
  return result;
}
function dispatch(run,crew,route){
  run.game.action('crew-'+crew);
  run.game.action('route-'+route);
  run.game.action('dispatch');
}

test('Firehouse Dispatch registers, completes all calls and awards 60 points',()=>{
  const run=createGame();
  run.game.init();
  expect(run.metadata[0]).toBe('Pocket Firehouse Dispatch');
  expect(run.buttons().map(x=>x[0])).toEqual(['ENGINE 1','LADDER 2','HAZMAT 3']);
  dispatch(run,'engine','river');
  expect(run.state.score).toBe(20);
  expect(run.buttons().map(x=>x[0])).toEqual(['ENGINE 1','LADDER 2','HAZMAT 3']);
  dispatch(run,'ladder','ridge');
  expect(run.state.score).toBe(40);
  dispatch(run,'hazmat','north');
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});
test('Unsafe crew-route pairings count toward the three-strike limit',()=>{
  const run=createGame();run.game.init();
  dispatch(run,'ladder','river');
  expect(run.state.strikes).toBe(1);
  expect(run.state.score).toBe(0);
  dispatch(run,'hazmat','ridge');
  expect(run.state.strikes).toBe(2);
  dispatch(run,'engine','north');
  expect(run.state.ended).toBe(true);
  expect(run.result.outcome?.won).toBe(false);
  expect(run.result.beeps).toHaveLength(3);
});
test('Changing the crew or route does not consume a mistake',()=>{
  const run=createGame();run.game.init();
  run.game.action('crew-engine');
  run.game.action('back-crew');
  run.game.action('crew-engine');
  run.game.action('route-ridge');
  run.game.action('back-route');
  expect(run.state.strikes).toBe(0);
  expect(run.buttons().map(x=>x[0])).toEqual(['RIVER ROAD','RIDGE CUT','NORTH LOOP','CHANGE UNIT']);
  run.game.action('route-river');run.game.action('dispatch');
  expect(run.state.score).toBe(20);
});
test('Timeout and restart restore a fresh shift',()=>{
  const run=createGame();run.game.init();
  dispatch(run,'engine','river');
  run.game.timeout();
  expect(run.result.outcome?.won).toBe(false);
  run.state.ended=false;run.state.score=0;run.game.init();
  expect(run.state.score).toBe(0);
  expect(run.state.round).toBe(0);
  expect(run.state.strikes).toBe(0);
  expect(run.state.t).toBe(110);
  expect(run.buttons()).toHaveLength(3);
});
test('Compact Android touchscreen flow dispatches all three incidents',async ({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Firehouse Dispatch',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await controls.filter({hasText:'ENGINE 1'}).tap();
  await controls.filter({hasText:'RIVER ROAD'}).tap();
  await controls.filter({hasText:'DISPATCH NOW'}).tap();
  await controls.filter({hasText:'LADDER 2'}).tap();
  await controls.filter({hasText:'RIDGE CUT'}).tap();
  await controls.filter({hasText:'DISPATCH NOW'}).click();
  await controls.filter({hasText:'HAZMAT 3'}).tap();
  await controls.filter({hasText:'NORTH LOOP'}).tap();
  await controls.filter({hasText:'DISPATCH NOW'}).click();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).not.toHaveClass(/hidden/);
  await expect(page.locator('#overlay-message')).toContainText('All three calls handled');
});
