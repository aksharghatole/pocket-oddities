import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bit-abacus.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(60+i*80,190)};
}
test('builds all four targets',()=>{
  const r=boot();
  for(const indices of [[1,3],[0,2],[1,2,3],[0,1,3]]){
    indices.forEach(r.tap);r.game.draw();r.game.action('check');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('clear resets beads and three wrong checks end play',()=>{
  const r=boot();r.tap(0);r.game.action('clear');
  expect(r.state.bits.every(b=>!b)).toBe(true);
  for(let i=0;i<3;i++)r.game.action('check');
  expect(r.result()).toBe(false);
});
test('Android touch toggles a bead and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bit Abacus');
  await page.getByRole('button',{name:'Play Pocket Bit Abacus',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*140/360,y:b.height*190/450}});
  await canvas.tap({position:{x:b.width*300/360,y:b.height*190/450}});
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
