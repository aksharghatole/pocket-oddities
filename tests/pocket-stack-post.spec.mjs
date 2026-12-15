import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-stack-post.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function push(g,i){g.tap(79+i*100,172);}
test('three postfix expressions reach the targets',()=>{
  const r=boot();
  push(r.game,0);push(r.game,1);push(r.game,2);r.game.action('mul');r.game.action('add');r.game.action('check');
  push(r.game,0);push(r.game,1);r.game.action('sub');push(r.game,2);r.game.action('mul');r.game.action('check');
  push(r.game,0);push(r.game,1);r.game.action('sub');push(r.game,2);r.game.action('mul');r.game.action('check');
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('operand order, clear and wrong targets',()=>{
  const r=boot();r.game.action('sub');push(r.game,1);expect(r.state.next).toBe(0);
  push(r.game,0);push(r.game,1);r.game.action('sub');expect(r.state.stack[0]).toBe(-1);
  r.game.action('clear');expect(r.state.next).toBe(0);
  for(let i=0;i<3;i++){push(r.game,0);push(r.game,1);push(r.game,2);r.game.action('add');r.game.action('add');r.game.action('check');}
  expect(r.result()).toBe(false);
});
test('Android touch pushes cards and combines values',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Stack Post');
  await page.getByRole('button',{name:'Play Pocket Stack Post',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(let i=0;i<3;i++)await canvas.tap({position:{x:box.width*(79+i*100)/360,y:box.height*172/450}});
  for(const name of ['×','+','CHECK'])await page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'CLEAR',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
