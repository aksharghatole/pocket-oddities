import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-gelato-churnmaster.js',import.meta.url),'utf8');
const recipes=[
  {temp:-8,speed:2,cycles:4,addAt:2},
  {temp:-10,speed:3,cycles:5,addAt:3},
  {temp:-12,speed:2,cycles:6,addAt:4}
];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},O(){},T(){}},controls(v){buttons=v??[];},
    addScore(v=1){state.score+=v;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
function completeBatch(g,r){
  while(g.state.temp>r.temp)g.game.action('temp-down');
  while(g.state.temp<r.temp)g.game.action('temp-up');
  while(g.state.speed<r.speed)g.game.action('speed-up');
  while(g.state.speed>r.speed)g.game.action('speed-down');
  for(let i=0;i<r.addAt;i++)g.game.action('churn');
  g.game.action('mix');
  for(let i=r.addAt;i<r.cycles;i++)g.game.action('churn');
  g.game.action('draw');
}
test('registers eight touch controls and completes all recipes for 60 points',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Gelato Churnmaster');
  expect(g.buttons().map(b=>b[1])).toEqual(['temp-down','temp-up','speed-down','speed-up','churn','mix','draw','reset']);
  expect(g.state.t).toBe(110);
  recipes.forEach(r=>completeBatch(g,r));
  expect(g.result.outcome?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.batch).toBe(3);
});
test('wrong freezer or dasher setting spoils a batch and three mistakes end the shift',()=>{
  const g=createGame();g.game.init();g.game.action('churn');
  expect(g.state.misses).toBe(1);expect(g.state.cycles).toBe(0);
  g.game.action('mix');g.game.action('draw');
  expect(g.state.ended).toBe(true);expect(g.result.outcome?.won).toBe(false);
});
test('inclusions must be added at the exact recipe cycle and reset is penalty-free',()=>{
  const g=createGame();g.game.init();
  g.game.action('temp-down');g.game.action('temp-down');g.game.action('speed-up');
  g.game.action('churn');g.game.action('reset');
  expect(g.state.cycles).toBe(0);expect(g.state.misses).toBe(0);
  g.game.action('mix');expect(g.state.misses).toBe(1);
});
test('temperature and speed remain bounded; timeout ends the shift',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<20;i++)g.game.action('temp-down');
  for(let i=0;i<20;i++)g.game.action('speed-up');
  expect(g.state.temp).toBe(-14);expect(g.state.speed).toBe(4);
  g.game.timeout();expect(g.result.outcome?.won).toBe(false);
});
test('restart restores the first recipe and clears progress',()=>{
  const g=createGame();g.game.init();completeBatch(g,recipes[0]);g.game.init();
  expect(g.state.score).toBe(0);expect(g.state.batch).toBe(0);
  expect(g.state.temp).toBe(-6);expect(g.state.speed).toBe(1);
});
test('compact Android touchscreen completes all three gelato batches',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Gelato Churnmaster',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(8);
  const tap=async(label,n=1)=>{for(let i=0;i<n;i++)await controls.getByRole('button',{name:label,exact:true}).tap();};
  const batch=async(tempDown,speedUp,speedDown,cycles,addAt)=>{
    await tap('TEMP −',tempDown);await tap('SPEED +',speedUp);await tap('SPEED −',speedDown);
    await tap('CHURN',addAt);await tap('ADD MIX-IN');await tap('CHURN',cycles-addAt);await tap('DRAW BATCH');
  };
  await batch(2,1,0,4,2);
  await batch(2,1,0,5,3);
  await batch(2,0,1,6,4);
  await expect(page.getByText(/Three silky gelato batches drawn perfectly/i)).toBeVisible();
});
