import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-taffy-puller.js',import.meta.url),'utf8');
const batches=[
  {pulls:4,start:'left'},
  {pulls:6,start:'right'},
  {pulls:8,start:'left'}
];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,colors:{},
    art:{base(){},R(...a){result.draws.push(['R',...a]);},O(...a){result.draws.push(['O',...a]);},L(...a){result.draws.push(['L',...a]);},T(...a){result.draws.push(['T',...a]);}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;result.game=factory(api);result.state=state;
  result.buttons=()=>buttons;result.result=result;return result;
}
function pullBatch(g,batch){
  for(let i=0;i<batch.pulls;i++)g.game.action(i%2===0?batch.start:(batch.start==='left'?'right':'left'));
  g.game.action('fold');
}

test('registers four large touch controls and folds all three batches for 60 points',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Taffy Puller');
  expect(g.buttons().map(b=>b[1])).toEqual(['left','right','fold','reset']);
  expect(g.state.t).toBe(105);
  batches.forEach(batch=>pullBatch(g,batch));
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.batch).toBe(3);
});
test('wrong-hand pull resets the stretch and three mistakes end the shift',()=>{
  const g=createGame();g.game.init();
  g.game.action('right');
  expect(g.state.pulls).toBe(0);expect(g.state.misses).toBe(1);
  g.game.action('right');g.game.action('right');
  expect(g.state.ended).toBe(true);
  expect(g.result.outcome?.won).toBe(false);
});
test('early fold is a mistake while reset clears progress without penalty',()=>{
  const g=createGame();g.game.init();
  g.game.action('left');g.game.action('reset');
  expect(g.state.pulls).toBe(0);expect(g.state.misses).toBe(0);
  g.game.action('fold');
  expect(g.state.misses).toBe(1);
});
test('restart restores the first batch and timeout ends the shift',()=>{
  const g=createGame();g.game.init();pullBatch(g,batches[0]);
  g.game.init();
  expect(g.state.score).toBe(0);expect(g.state.batch).toBe(0);expect(g.state.pulls).toBe(0);
  g.game.timeout();expect(g.result.outcome?.won).toBe(false);
});
test('compact Android touchscreen completes all three taffy batches',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Taffy Puller',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  const tap=async(label,n=1)=>{for(let i=0;i<n;i++)await controls.filter({hasText:label}).tap();};
  await tap('LEFT PULL',2);await tap('RIGHT PULL',2);await tap('FOLD BATCH');
  await tap('RIGHT PULL',3);await tap('LEFT PULL',3);await tap('FOLD BATCH');
  await tap('LEFT PULL',4);await tap('RIGHT PULL',4);await tap('FOLD BATCH');
  await expect(page.getByText(/Three glossy batches folded perfectly/i)).toBeVisible();
});
