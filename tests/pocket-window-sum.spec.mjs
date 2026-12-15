import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-window-sum.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function tap(g,i){g.tap(48+i*52,190);}
test('windows match in either direction across all rows',()=>{
  const r=boot();
  for(const [a,b] of [[4,2],[2,4],[3,5]]){
    tap(r.game,a);tap(r.game,b);
    expect(()=>r.game.draw()).not.toThrow();r.game.action('check');
  }
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('clear and failed checks respect attempts',()=>{
  const r=boot();tap(r.game,0);r.game.action('clear');
  r.game.action('check');expect(r.state.tries).toBe(3);
  tap(r.game,0);
  for(let i=0;i<3;i++)r.game.action('check');
  expect(r.outcome()).toBe(false);
});
test('Android touch selects and checks a window',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Window Sum');
  await page.getByRole('button',{name:'Play Pocket Window Sum',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [2,4])await canvas.tap({position:{x:box.width*(48+i*52)/360,y:box.height*190/450}});
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
