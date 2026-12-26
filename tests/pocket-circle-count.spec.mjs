import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-circle-count.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){}},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap(i){
    const a=-Math.PI/2+i*2*Math.PI/state.players.length;
    game.tap(180+106*Math.cos(a),185+106*Math.sin(a));
  }};
}
test('completes all circles with correct clockwise counts',()=>{
  const r=boot();
  for(const [n,step] of [[4,2],[5,3],[6,4]]){
    for(let count=n;count>1;count--){
      r.game.draw();
      r.tap((r.state.start+step-1)%count);
    }
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(120);
});
test('rejects incorrect counts and ignores outside taps',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  r.tap(0);r.tap(0);r.tap(0);expect(r.result()).toBe(false);
});
test('Android touch selects a player and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Circle Count');
  await page.getByRole('button',{name:'Play Pocket Circle Count',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*286/360,y:b.height*185/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
