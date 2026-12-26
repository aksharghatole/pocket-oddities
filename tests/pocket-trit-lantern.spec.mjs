import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-trit-lantern.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,lamp:i=>game.tap(70+110*i,220),send:()=>game.tap(180,380)};
}
test('matches four ternary signals',()=>{
  const r=boot();
  for(const levels of [[0,1,2],[1,0,2],[2,0,1],[2,2,0]]){
    levels.forEach((n,i)=>{for(let j=0;j<n;j++)r.lamp(i);});
    r.game.draw();r.send();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('three wrong signals end play',()=>{
  const r=boot();r.game.tap(2,220);r.send();r.send();r.send();
  expect(r.result()).toBe(false);r.lamp(0);expect(r.state.lamps[0]).toBe(0);
});
test('Android touch cycles a lantern and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Trit Lantern');
  await page.getByRole('button',{name:'Play Pocket Trit Lantern',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const x of [180,290,290])await canvas.tap({position:{x:b.width*x/360,y:b.height*220/450}});
  await canvas.tap({position:{x:b.width/2,y:b.height*380/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
