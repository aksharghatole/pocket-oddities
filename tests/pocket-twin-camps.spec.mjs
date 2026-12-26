import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-twin-camps.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,toggle(i){
    const a=2*Math.PI*i/state.colors.length-Math.PI/2;
    game.tap(180+100*Math.cos(a),220+100*Math.sin(a));
  }};
}
test('assigns all three camps',()=>{
  const r=boot();
  for(const set of [[1,3],[1,3,5],[1,3,5]]){
    set.forEach(i=>r.toggle(i));r.game.draw();r.game.action('confirm');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('reset and failed confirmations',()=>{
  const r=boot();r.toggle(0);r.game.action('reset');
  expect(r.state.colors.every(c=>c===0)).toBe(true);
  for(let i=0;i<3;i++)r.game.action('confirm');
  expect(r.result()).toBe(false);
});
test('Android touch switches a traveler and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Twin Camps');
  await page.getByRole('button',{name:'Play Pocket Twin Camps',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const [x,y] of [[280,220],[80,220]])await canvas.tap({position:{x:b.width*x/360,y:b.height*y/450}});
  await page.getByRole('button',{name:'CONFIRM CAMPS'}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
