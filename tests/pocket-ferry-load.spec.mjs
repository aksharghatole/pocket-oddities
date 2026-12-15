import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ferry-load.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function tap(g,i){g.tap(79+i%3*100,192+Math.floor(i/3)*75);}
test('balanced cargo completes three crossings',()=>{
  const r=boot();
  for(const [count,left] of [[4,[0,3]],[5,[1,4]],[6,[0,2,5]]]){
    for(let i=0;i<count;i++){tap(r.game,i);if(!left.includes(i))tap(r.game,i);}
    expect(()=>r.game.draw()).not.toThrow();
    r.game.action('sail');
  }
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('incomplete cargo is rejected and imbalance costs tries',()=>{
  const r=boot();r.game.action('sail');expect(r.state.tries).toBe(3);
  for(let i=0;i<4;i++)tap(r.game,i);
  for(let i=0;i<3;i++)r.game.action('sail');
  expect(r.outcome()).toBe(false);
});
test('Android touch cycles crates and clears the load',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ferry Load');
  await page.getByRole('button',{name:'Play Pocket Ferry Load',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(let i=0;i<4;i++){
    const pos={x:box.width*(79+i%3*100)/360,y:box.height*(192+Math.floor(i/3)*75)/450};
    await canvas.tap({position:pos});
    if(i===1||i===2)await canvas.tap({position:pos});
  }
  await page.getByRole('button',{name:'SAIL',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
