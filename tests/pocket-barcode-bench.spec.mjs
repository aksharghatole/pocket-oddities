import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-barcode-bench.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,355)};
}
test('decodes four binary labels',()=>{
  const r=boot();for(const i of [0,1,0,2]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('ignores outside taps and fails after three mistakes',()=>{
  const r=boot();r.game.tap(10,355);expect(r.state.errors).toBe(0);
  r.tap(1);r.tap(1);r.tap(1);expect(r.result()).toBe(false);
});
test('Android touch scans a label and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Barcode Bench');
  await page.getByRole('button',{name:'Play Pocket Barcode Bench',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*73/360,y:b.height*355/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
