import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ripple-relay.js',import.meta.url),'utf8');
function boot(){
  let factory,outcome;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false};
  const art=Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){outcome=w;state.ended=true;}});
  game.init();return {game,state,outcome:()=>outcome};
}
function tap(g,i){g.tap(84+i%3*96,201+Math.floor(i/3)*72);}
test('pulse solutions complete all boards',()=>{
  const r=boot();
  for(const seq of [[0,4],[1,5,7],[0,2,6,8]]){
    for(const i of seq)tap(r.game,i);
    expect(()=>r.game.draw()).not.toThrow();
  }
  expect(r.state.score).toBe(60);expect(r.outcome()).toBe(true);
});
test('reset restores board and budget exhaustion loses',()=>{
  const r=boot(),initial=r.state.lights;
  tap(r.game,1);r.game.action('reset');
  expect(r.state.lights).toBe(initial);expect(r.state.pulses).toBe(0);
  for(let i=0;i<3;i++)tap(r.game,1);
  expect(r.outcome()).toBe(false);
});
test('Android touch pulses and resets',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ripple Relay');
  await page.getByRole('button',{name:'Play Pocket Ripple Relay',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [0,4])await canvas.tap({position:{x:box.width*(84+i%3*96)/360,y:box.height*(201+Math.floor(i/3)*72)/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'RESET',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
