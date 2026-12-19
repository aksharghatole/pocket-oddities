import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-island-ferries.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {state,game,result:()=>result};
}
test('rejects incomplete dispatches',()=>{
  const r=boot();for(let i=0;i<3;i++)r.game.action('dispatch');
  expect(r.result()).toBe(false);
});
test('route toggles and clear',()=>{
  const r=boot();r.game.tap(122,140.5);expect(r.state.routes.size).toBe(1);
  r.game.tap(122,140.5);expect(r.state.routes.size).toBe(0);
  r.game.tap(122,140.5);r.game.action('clear');expect(r.state.routes.size).toBe(0);
});
test('touch assigns a ferry and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Island Ferries');
  await page.getByRole('button',{name:'Play Pocket Island Ferries',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*122/360,y:b.height*140.5/450}});
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
