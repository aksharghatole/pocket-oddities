import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-venn-vault.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){},S(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(20+(i+0.5)*320/3,343)};
}
test('opens four vaults with shared tokens',()=>{
  const r=boot();for(const i of [0,1,2,0]){r.game.draw();r.tap(i);}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('outside taps are ignored and three errors lock the vault',()=>{
  const r=boot();r.game.tap(10,343);expect(r.state.errors).toBe(0);
  r.tap(1);r.tap(1);r.tap(1);expect(r.result()).toBe(false);
});
test('Android touch opens a vault and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Venn Vault');
  await page.getByRole('button',{name:'Play Pocket Venn Vault',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*73/360,y:b.height*343/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
