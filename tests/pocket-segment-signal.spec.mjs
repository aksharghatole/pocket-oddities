import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-segment-signal.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('repairs all four signals',()=>{
  const r=boot(),pos={a:[180,150],b:[233,201],c:[233,295],d:[180,346],e:[127,295],f:[127,201],g:[180,248]};
  for(const digit of ['abdeg','bcfg','acdefg','abcdfg']){
    for(const bar of digit)r.game.tap(...pos[bar]);
    r.game.draw();r.game.action('check');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(100);
});
test('clear and reject three incorrect displays',()=>{
  const r=boot();r.game.tap(180,150);r.game.action('clear');
  expect(r.state.lit.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('check');
  expect(r.result()).toBe(false);
});
test('touch toggles target digit 2 and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Segment Signal');
  await page.getByRole('button',{name:'Play Pocket Segment Signal',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(const [x,y] of [[180,150],[233,201],[180,346],[127,295],[180,248]]){
    await canvas.tap({position:{x:b.width*x/360,y:b.height*y/450}});
  }
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('25');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
