import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-beat-dock.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:()=>game.tap(180,360)};
}
test('lands four distinct beats',()=>{
  const r=boot();r.tap();
  for(let i=0;i<3;i++){r.game.update(0.9);r.game.draw();r.tap();}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects duplicate and offbeat taps',()=>{
  const r=boot();r.tap();r.tap();r.game.update(0.45);r.tap();r.tap();
  expect(r.result()).toBe(false);
});
test('Android touch hits drum and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Beat Dock');
  await page.getByRole('button',{name:'Play Pocket Beat Dock',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width/2,y:b.height*360/450}});
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
