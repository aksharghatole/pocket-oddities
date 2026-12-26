import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-route-cost.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  const pos=[[65,180],[180,110],[180,250],[295,180]];
  return {game,state,result:()=>result,station:i=>game.tap(...pos[i]),check:()=>game.tap(180,367)};
}
test('finds minimum routes on all maps',()=>{
  const r=boot();
  for(const route of [[1,2,3],[2,1,3],[1,3]]){
    route.forEach(r.station);r.game.draw();r.check();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('undoes and rejects expensive routes',()=>{
  const r=boot();r.station(3);expect(r.state.path.length).toBe(1);
  r.station(1);r.station(0);expect(r.state.path.length).toBe(1);
  for(let i=0;i<3;i++){r.station(2);r.station(3);r.check();if(i<2){r.station(2);r.station(0);}}
  expect(r.result()).toBe(false);
});
test('Android touch chooses a route',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Route Cost');
  await page.getByRole('button',{name:'Play Pocket Route Cost',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const [x,y] of [[180,110],[180,250],[295,180],[180,367]])
    await canvas.tap({position:{x:b.width*x/360,y:b.height*y/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
