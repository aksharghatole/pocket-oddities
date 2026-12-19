import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bracket-courier.js',import.meta.url),'utf8');
function boot() {
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(40+56*i,220)};
}
test('unwraps all nested messages',()=>{
  const r=boot();
  for(const message of ['([]){}','{[()]}','()[{}]','[({})]']) {
    const stack=[];
    for(const ch of message) {
      if('([{'.includes(ch)) stack.push(ch);
      else stack.pop();
    }
    while(r.state.tokens.length) {
      const t=r.state.tokens;
      const i=[...t].findIndex((v,j)=>({'(':')','[':']','{':'}'})[v]===t[j+1] && j+1<t.length);
      expect(i).toBeGreaterThanOrEqual(0);
      r.tap(i);r.tap(i+1);
    }
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(120);
});
test('rejects non-neighbors and ends after three mistakes',()=>{
  const r=boot();
  for(let i=0;i<3;i++){r.tap(0);r.tap(3);}
  expect(r.result()).toBe(false);expect(r.state.score).toBe(0);
});
test('touch removes a pair and returns home',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bracket Courier');
  await page.getByRole('button',{name:'Play Pocket Bracket Courier',exact:true}).tap();
  const canvas=page.locator('#arena'), b=await canvas.boundingBox();
  for(const x of [96,152]) await canvas.tap({position:{x:b.width*x/360,y:b.height*220/450}});
  await expect(page.locator('#score')).toHaveText('10');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
