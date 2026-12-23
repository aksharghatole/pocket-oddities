import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-diagonal-draft.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick(i,n){const a=2*Math.PI*i/n-Math.PI/2;game.tap(180+108*Math.cos(a),230+108*Math.sin(a));}};
}
test('triangulates all polygons',()=>{
  const r=boot();for(const n of [4,5,6]){
    for(let i=2;i<n-1;i++){r.pick(0,n);r.pick(i,n);}
    r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects crossings and supports undo',()=>{
  const r=boot();
  for(let i=0;i<3;i++){r.pick(0,4);r.pick(1,4);}
  expect(r.state.errors).toBe(0);
  r.pick(0,4);r.pick(2,4);expect(r.state.round).toBe(1);
  r.pick(0,5);r.pick(2,5);r.pick(1,5);r.pick(3,5);
  expect(r.state.errors).toBe(1);r.game.action('undo');expect(r.state.lines.length).toBe(0);
  const s=boot();s.pick(0,4);s.game.action('clear');expect(s.state.first).toBeNull();
});
test('Android touch draws a diagonal',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Diagonal Draft');
  await page.getByRole('button',{name:'Play Pocket Diagonal Draft',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const y of [122,338])await canvas.tap({position:{x:b.width*180/360,y:b.height*y/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
});
