import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lava-channeler.js',import.meta.url),'utf8');
function makeGame(){
  let factory,metadata,result={};
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window});
  const state={score:0,ended:false};
  const noop=()=>{};
  const api={state,colors:{white:'#fff',mint:'#0f0',yellow:'#ff0',pink:'#f0f',blue:'#0ff',muted:'#aaa'},art:{base:noop,R:noop,O:noop,T:noop},controls:noop,beep:noop,addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();
  return {metadata,state,game,result:()=>result};
}
const cell=(r,c)=>[60+c*60,145+r*60];
test('Lava Channeler registers as one playable strategy pack',()=>{
  const g=makeGame();
  expect(g.metadata.slice(0,3)).toEqual(['Pocket Lava Channeler','strategy','🌋']);
  expect(typeof g.game.draw).toBe('function');
});
test('two barriers per map divert all three surges to the safe basin',()=>{
  const g=makeGame();
  for(const [a,b] of [[[2,1],[2,3]],[[1,2],[3,2]],[[1,2],[3,2]]]){
    for(const [r,c] of [a,b])g.game.tap(...cell(r,c));
    g.game.action('flow');
  }
  expect(g.state.score).toBe(60);
  expect(g.result().won).toBe(true);
});
test('barrier budget and clear action are enforced',()=>{
  const g=makeGame();
  g.game.tap(...cell(2,1));g.game.tap(...cell(2,3));g.game.tap(...cell(0,0));
  expect(g.state.barriers).toHaveLength(2);
  g.game.action('clear');
  expect(g.state.barriers).toHaveLength(0);
});
test('three failed containment plans end the shift',()=>{
  const g=makeGame();
  for(let i=0;i<3;i++){
    g.game.tap(...cell(3,2));g.game.tap(...cell(0,0));g.game.action('flow');
  }
  expect(g.state.misses).toBe(3);
  expect(g.result().won).toBe(false);
});
test('timer expiry ends an unfinished survey',()=>{
  const g=makeGame();g.game.update(91);
  expect(g.result().won).toBe(false);
});
test('compact Android touchscreen can complete all three maps',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lava Channeler');
  await page.getByRole('button',{name:'Play Pocket Lava Channeler'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Lava Channeler');
  const arena=page.locator('#arena'),box=await arena.boundingBox();
  const tapCell=async(r,c)=>arena.tap({position:{x:(60+c*60)*box.width/360,y:(145+r*60)*box.height/450}});
  const flow=page.getByRole('button',{name:'FLOW LAVA'});
  for(const cells of [[[2,1],[2,3]],[[1,2],[3,2]],[[1,2],[3,2]]]){
    for(const [r,c] of cells)await tapCell(r,c);
    await flow.tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All three lava surges');
  expect(errors).toEqual([]);
});
test('unsafe channel plans count toward the three-miss limit on Android touch',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lava Channeler');
  await page.getByRole('button',{name:'Play Pocket Lava Channeler'}).tap();
  const arena=page.locator('#arena'),box=await arena.boundingBox();
  const tapCell=async(r,c)=>arena.tap({position:{x:(60+c*60)*box.width/360,y:(145+r*60)*box.height/450}});
  const flow=page.getByRole('button',{name:'FLOW LAVA'});
  for(let i=0;i<3;i++){await tapCell(3,2);await tapCell(0,0);await flow.tap();}
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
});
