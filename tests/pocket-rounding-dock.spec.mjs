import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-rounding-dock.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,320)};
}
test('rounds four deliveries including halfway up',()=>{
  const r=boot();
  for(const i of [0,2,1,1]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('three docking errors end play and outside taps do nothing',()=>{
  const r=boot();r.game.tap(5,320);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.tap(2);
  expect(r.result()).toBe(false);r.tap(0);expect(r.state.score).toBe(0);
});
test('Android touch docks cargo and returns to launcher',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rounding Dock');
  await page.getByRole('button',{name:'Play Pocket Rounding Dock',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*(20+160/3)/360,y:box.height*320/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
