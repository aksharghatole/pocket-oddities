import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-shadow-theatre.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};
}
function solve(g,x,y,r){
  while(g.state.x<x)g.game.action('right');while(g.state.x>x)g.game.action('left');
  while(g.state.y<y)g.game.action('down');while(g.state.y>y)g.game.action('up');
  while(g.state.rotation!==r)g.game.action('rotate');
  g.game.action('cast');
}
test('registers a single shadow theatre with six touch controls',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Shadow Theatre');expect(g.api.buttons).toHaveLength(6);
});
test('aligns all three silhouettes and completes the show',()=>{
  const g=boot();solve(g,1,0,1);solve(g,-1,1,3);solve(g,2,-1,2);
  expect(g.result().won).toBe(true);expect(g.state.hits).toBe(3);expect(g.state.score).toBe(300);
});
test('incorrect casts consume the three-show-miss budget',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('cast');
  expect(g.result().won).toBe(false);expect(g.state.misses).toBe(3);
});
test('position and rotation controls stay within their limits',()=>{
  const g=boot();for(let i=0;i<9;i++){g.game.action('left');g.game.action('up');}
  expect(g.state.x).toBe(-2);expect(g.state.y).toBe(-2);
  for(let i=0;i<9;i++)g.game.action('rotate');expect(g.state.rotation).toBe(1);
});
test('timeout ends an unfinished performance',()=>{
  const g=boot();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);
});
test('compact Android touchscreen completes all three shadow scenes',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shadow Theatre');
  await page.getByRole('button',{name:'Play Pocket Shadow Theatre',exact:true}).tap();
  const press=async name=>page.getByRole('button',{name,exact:true}).tap();
  await press('RIGHT ▶');await press('ROTATE ↻');await press('CAST SHADOW');
  await press('◀ LEFT');await press('▼ DOWN');for(let i=0;i<3;i++)await press('ROTATE ↻');await press('CAST SHADOW');
  await press('RIGHT ▶');await press('RIGHT ▶');await press('▲ UP');for(let i=0;i<2;i++)await press('ROTATE ↻');await press('CAST SHADOW');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('300');
});