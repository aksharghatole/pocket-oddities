import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-herbarium-press.js',import.meta.url),'utf8');
const specimens=[{blotter:2,weight:3,dry:2},{blotter:1,weight:2,dry:3},{blotter:3,weight:1,dry:1}];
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
function complete(g,p){
  for(let i=0;i<p.blotter;i++)g.game.action('blotter-up');
  for(let i=1;i<p.weight;i++)g.game.action('weight-up');
  g.game.action('press');
  for(let i=1;i<p.dry;i++)g.game.action('dry-up');
  g.game.action('dry');g.game.action('inspect');
}
test('registration and all three herbarium sheets score 60 points',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Herbarium Press');
  expect(g.buttons()).toHaveLength(9);
  specimens.forEach(p=>complete(g,p));
  expect(g.result.outcome?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('failed stack cannot be recovered without restarting the specimen',()=>{
  const g=createGame();g.game.init();g.game.action('press');
  expect(g.state.mistakes).toBe(1);expect(g.state.pressed).toBe(false);
});
test('compact Android touchscreen completes three real specimens',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Herbarium Press',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(9);
  const tap=async(index,n=1)=>{for(let i=0;i<n;i++)await controls.nth(index).tap();};
  const specimen=async(blotter,weight,dry)=>{
    await tap(0,blotter);await tap(2,weight-1);await tap(6);
    await tap(4,dry-1);await tap(7);await tap(8);
  };
  for(const p of specimens)await specimen(p.blotter,p.weight,p.dry);
  await expect(page.getByText(/Three botanical specimens preserved/i)).toBeVisible();
});
test('three damaged sheets produce a loss and restart returns to a clean score',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Herbarium Press',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await controls.nth(6).tap();await controls.nth(6).tap();await controls.nth(6).tap();
  await expect(page.getByText(/Three specimens were damaged/i)).toBeVisible();
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
