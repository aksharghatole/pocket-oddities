import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-clue-loom.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},controls(){},beep(){},
    addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();
  return {game,state,result:()=>result,tap:i=>game.tap(145+i%3*74,191+Math.floor(i/3)*74)};
}
test('weaves three patterns from run clues',()=>{
  const r=boot();
  for(const cells of [[1,3,4,5,7],[0,1,2,4,7],[0,2,4,6,8]]){
    cells.forEach(r.tap);r.game.draw();r.game.action('check');
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('clear and wrong checks work',()=>{
  const r=boot();r.tap(0);r.game.action('clear');
  expect(r.state.cells.every(c=>!c)).toBe(true);
  for(let i=0;i<3;i++)r.game.action('check');
  expect(r.result()).toBe(false);
});
test('Android touch weaves and erases a cell',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Clue Loom');
  await page.getByRole('button',{name:'Play Pocket Clue Loom',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  for(let i=0;i<2;i++)await canvas.tap({position:{x:b.width*145/360,y:b.height*191/450}});
  await canvas.tap({position:{x:b.width*219/360,y:b.height*191/450}});
  for(const i of [3,4,5,7])await canvas.tap({position:{x:b.width*(145+i%3*74)/360,y:b.height*(191+Math.floor(i/3)*74)/450}});
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
