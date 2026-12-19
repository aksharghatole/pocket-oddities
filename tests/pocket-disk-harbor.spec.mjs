import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-disk-harbor.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){},L(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(70+110*i,220)};
}
test('transfers the complete stack',()=>{
  const r=boot();
  for(const [a,b] of [[0,2],[0,1],[2,1],[0,2],[1,0],[1,2],[0,2]]){r.tap(a);r.tap(b);}
  expect(r.result()).toBe(true);expect(r.state.moves).toBe(7);
});
test('rejects illegal placement and resets',()=>{
  const r=boot();r.tap(0);r.tap(1);r.tap(0);r.tap(1);
  expect(r.state.moves).toBe(1);
  r.game.action('reset');expect(r.state.moves).toBe(0);
});
test('touch transfers a ring and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Disk Harbor');
  await page.getByRole('button',{name:'Play Pocket Disk Harbor',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const x of [70,290])await canvas.tap({position:{x:b.width*x/360,y:b.height*220/450}});
  await expect(page.locator('#score')).toHaveText('5');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
