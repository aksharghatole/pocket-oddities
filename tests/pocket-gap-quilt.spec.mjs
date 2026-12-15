import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-gap-quilt.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function tap(g,i){g.tap(100+i%2*150,182+Math.floor(i/2)*65);}
test('exact covers complete all quilts',()=>{
  const r=boot();
  for(const picks of [[0,1],[1,2,4],[0,1,2]]){
    picks.forEach(i=>tap(r.game,i));r.game.draw();r.game.action('sew');
  }
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('overlaps and gaps cost retries; clear resets selection',()=>{
  const r=boot();tap(r.game,0);tap(r.game,2);r.game.action('sew');
  expect(r.state.tries).toBe(2);r.game.action('clear');
  r.game.action('sew');r.game.action('sew');expect(r.outcome()).toBe(false);
});
test('Android touch selects patches and sews',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gap Quilt');
  await page.getByRole('button',{name:'Play Pocket Gap Quilt',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const x of [100,250])await canvas.tap({position:{x:box.width*x/360,y:box.height*182/450}});
  await page.getByRole('button',{name:'SEW',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
