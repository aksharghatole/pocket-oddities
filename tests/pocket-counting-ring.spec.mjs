import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-counting-ring.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','O'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function pick(game,n,i){
  const a=2*Math.PI*i/n-Math.PI/2;
  game.tap(180+110*Math.cos(a),222+110*Math.sin(a));
}
test('correct predictions complete the three rings',()=>{
  const r=boot();
  for(const [n,i] of [[5,2],[6,0],[7,1]]){
    pick(r.game,n,i);r.game.draw();r.game.action('ring');
  }
  expect(r.state.score).toBe(60);expect(r.result()).toBe(true);
});
test('empty selections are safe and wrong predictions end the game',()=>{
  const r=boot();r.game.action('ring');expect(r.state.tries).toBe(3);
  for(let i=0;i<3;i++){pick(r.game,5,0);r.game.action('ring');}
  expect(r.result()).toBe(false);
});
test('Android touch selects a bell and rings',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Counting Ring');
  await page.getByRole('button',{name:'Play Pocket Counting Ring',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  const a=4*Math.PI/5-Math.PI/2;
  await canvas.tap({position:{x:box.width*(180+110*Math.cos(a))/360,y:box.height*(222+110*Math.sin(a))/450}});
  await page.getByRole('button',{name:'RING',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
