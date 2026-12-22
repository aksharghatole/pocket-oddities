import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-magnet-crane.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={draws:[],outcome:null};
  const api={
    state,
    colors:{yellow:'#ffff00',mint:'#00ff00',white:'#ffffff',muted:'#888888'},
    helpers:{},
    art:{base(){},R(){},O(){},S(){},L(){},T(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;
  result.game=factory(api);
  result.state=state;
  result.buttons=()=>buttons;
  result.result=result;
  return result;
}
test('Magnet Crane recovers all nine crates using lane and polarity controls',()=>{
  const run=createGame();run.game.init();
  expect(run.buttons().map(b=>b[1])).toEqual(['left','right','flip','lift']);
  const solution=[
    [['left'],[]],
    [['right','right'],['flip']],
    [['left'],['flip']],
    [['right'],['flip']],
    [['left','left'],['flip']],
    [['right'],['flip']],
    [[],['flip']],
    [['right'],[]],
    [['left','left'],['flip']]
  ];
  for(const [moves,flips] of solution){
    for(const move of moves)run.game.action(move);
    for(const flip of flips)run.game.action(flip);
    run.game.action('lift');
    if(run.state.ended)break;
  }
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.recovered).toBe(9);
  expect(run.state.score).toBe(90);
});
test('wrong lane and polarity consume misses; three misses end the shift',()=>{
  const run=createGame();run.game.init();
  run.game.action('lift');
  expect(run.state.misses).toBe(1);
  run.game.action('flip');run.game.action('lift');
  expect(run.state.misses).toBe(2);
  run.game.action('lift');
  expect(run.result.outcome?.won).toBe(false);
});
test('move budget and tide timer stop play cleanly',()=>{
  const moves=createGame();moves.game.init();
  for(let i=0;i<36;i++)moves.game.action('left');
  expect(moves.result.outcome?.won).toBe(false);
  const timer=createGame();timer.game.init();timer.game.update(101);
  expect(timer.result.outcome?.won).toBe(false);
});
test('Android compact touchscreen controls operate every crane action',async ({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Magnet Crane',exact:true}).first().tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  await controls.filter({hasText:'LEFT'}).tap();
  await controls.filter({hasText:'LOWER MAGNET'}).tap();
  await expect(page.locator('#score')).toHaveText('10');
  await controls.filter({hasText:'RIGHT'}).tap();
  await controls.filter({hasText:'RIGHT'}).tap();
  await controls.filter({hasText:'FLIP POLARITY'}).tap();
  await controls.filter({hasText:'LOWER MAGNET'}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-controls')).toBeVisible();
});
