import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-interval-radar.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function scan(game,i){game.tap(60+i%5*60,134+Math.floor(i/5)*48);}
test('signals complete three grids and score',()=>{
  const r=boot();
  for(const i of [18,4,21]){scan(r.game,i);r.game.draw();}
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('distance, repeat scans and retry limits',()=>{
  const r=boot();scan(r.game,0);expect(r.state.readings[0]).toBe(6);
  scan(r.game,0);expect(r.state.scans).toBe(1);
  for(let round=0;round<3;round++)for(let i=0;i<4;i++)scan(r.game,i);
  expect(r.result()).toBe(false);
});
test('Android touch scans a cell and finds a signal',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Interval Radar');
  await page.getByRole('button',{name:'Play Pocket Interval Radar',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const i of [0,18])await canvas.tap({position:{x:box.width*(60+i%5*60)/360,y:box.height*(134+Math.floor(i/5)*48)/450}});
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
