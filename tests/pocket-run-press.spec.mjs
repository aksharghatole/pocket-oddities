import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-run-press.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function cut(r,i,n){r.game.tap(30+i*300/n,268);}
test('compresses all three strips',()=>{
  const r=boot();
  for(const a of ['AAABBCC','BBACCCAA','CCBAABBBB']){
    for(let i=1;i<a.length;i++)if(a[i]!==a[i-1])cut(r,i,a.length);
    r.game.draw();r.game.action('press');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('cuts toggle and incorrect submissions exhaust tries',()=>{
  const r=boot();cut(r,3,7);cut(r,3,7);expect(r.state.cuts.size).toBe(0);
  cut(r,1,7);r.game.action('clear');expect(r.state.cuts.size).toBe(0);
  for(let i=0;i<3;i++)r.game.action('press');
  expect(r.result()).toBe(false);
});
test('Android touch cuts and presses a strip',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Run Press');
  await page.getByRole('button',{name:'Play Pocket Run Press',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [3,5])await canvas.tap({position:{x:box.width*(30+i*300/7)/360,y:box.height*268/450}});
  await page.getByRole('button',{name:'PRESS',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
