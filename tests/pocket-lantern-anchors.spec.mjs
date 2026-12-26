import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-lantern-anchors.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,post:n=>game.tap(49+n*44,350)};
}
test('lights all harbors within budget',()=>{
  const r=boot();for(const posts of [[1,5],[1,3,5],[2,3,5]]){
    posts.forEach(r.post);r.game.draw();r.game.action('confirm');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('toggles, respects budget and ends after misses',()=>{
  const r=boot();[1,5,3].forEach(r.post);expect(r.state.posts.size).toBe(2);
  r.post(1);expect(r.state.posts.size).toBe(1);r.game.action('clear');
  for(let i=0;i<3;i++)r.game.action('confirm');expect(r.result()).toBe(false);
});
test('Android touch places and removes a lantern',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lantern Anchors');
  await page.getByRole('button',{name:'Play Pocket Lantern Anchors',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const n of [1,5])await canvas.tap({position:{x:b.width*(49+n*44)/360,y:b.height*350/450}});
  await page.getByRole('button',{name:'CONFIRM LIGHTS'}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
});
