import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-map-ink.js',import.meta.url),'utf8');
const points=[[180,115],[278,185],[240,292],[120,292],[82,185],[180,350],[180,220]];
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T','O','L'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
test('three properly colored maps complete the shift',()=>{
  const r=boot();
  for(const inks of [[1,2,1,2,3],[1,2,3,2,3,1],[1,2,1,2,1,2,3]]){
    inks.forEach((c,i)=>{for(let j=0;j<c;j++)r.game.tap(...points[i]);});
    r.game.draw();r.game.action('submit');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('empty maps cost tries and clear resets ink',()=>{
  const r=boot();r.game.tap(...points[0]);r.game.action('clear');expect(r.state.inks[0]).toBe(0);
  for(let i=0;i<3;i++)r.game.action('submit');
  expect(r.result()).toBe(false);
});
test('Android touch colors a district and clears',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Map Ink');
  await page.getByRole('button',{name:'Play Pocket Map Ink',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*180/360,y:box.height*115/450}});
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
