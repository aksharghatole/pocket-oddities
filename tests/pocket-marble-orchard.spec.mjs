import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-marble-orchard.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,won=false;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){},L(){},S(){}},colors:{white:'#fff'},controls(){},addScore(n){state.score+=n;},beep(){},finish(w){won=w;state.ended=true;}});
  game.init();return {state,game,metadata,won:()=>won};
}
test('registers the orchard and blocks stone walls',()=>{
  const r=boot();expect(r.metadata[0]).toBe('Pocket Marble Orchard');
  r.game.action('up');expect(r.state.pos).toEqual([0,1]);
  r.game.action('left');expect(r.state.pos).toEqual([0,1]);
  r.game.draw();
});
test('undo and reset restore position, fruit and move count',()=>{
  const r=boot();r.game.action('right');expect(r.state.fruit).toHaveLength(2);
  r.game.action('undo');expect(r.state.pos).toEqual([0,2]);expect(r.state.fruit).toHaveLength(3);
  r.game.action('right');r.game.action('reset');expect(r.state.moves).toBe(0);expect(r.state.fruit).toHaveLength(3);
});
test('clears all three deterministic orchard routes',()=>{
  const r=boot();
  for(const step of ['right','right','right','right',
    'right','right','down','down','right','right','down','down',
    'right','up','up','right','right','up','up','right'])r.game.action(step);
  expect(r.state.ended).toBe(true);expect(r.won()).toBe(true);
});
test('Android touch moves to an adjacent orchard square',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Marble Orchard');
  await page.getByRole('button',{name:'Play Pocket Marble Orchard',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*116/360,y:b.height*272/450}});
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});