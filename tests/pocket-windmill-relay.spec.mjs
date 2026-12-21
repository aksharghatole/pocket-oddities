import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-windmill-relay.js',import.meta.url),'utf8');
function boot(){
  let factory,meta,won=false;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},T(){},L(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',blue:'#00f',muted:'#888'},controls(){},addScore(n){state.score+=n;},finish(w){won=w;state.ended=true;}});
  game.init();return {state,game,meta,won:()=>won};
}
test('registers a three-harbour vane-routing puzzle',()=>{
  const r=boot();expect(r.meta[0]).toBe('Pocket Windmill Relay');expect(r.state.level).toBe(0);
  expect(r.state.arrows).toHaveLength(16);r.game.draw();
});
test('undo restores a rotated vane and reset restores the board',()=>{
  const r=boot(),before=[...r.state.arrows];r.game.tap(70,170);
  expect(r.state.turns).toBe(1);r.game.action('undo');expect(r.state.arrows).toEqual(before);
  r.game.tap(70,170);r.game.action('reset');expect(r.state.arrows).toEqual(before);
});
test('solved harbour advances and a complete route wins',()=>{
  const r=boot();
  // The known route for each harbour is restored by rotating its deliberately
  // scrambled route vanes clockwise until the intended exit is selected.
  const paths=[[[0,1],[1,1],[1,2],[2,2],[3,2]],[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[1,3],[2,3]],[[0,3],[1,3],[1,2],[0,2],[0,1],[1,1],[2,1],[2,2],[3,2]]];
  const wrong=[[1,3],[0,4,6],[2,5,7]];
  for(let level=0;level<3;level++){
    const path=paths[level],indices=wrong[level];
    for(const i of indices){const [x,y]=path[i];r.game.tap(70+x*73,170+y*68);}
    if(level<2)expect(r.state.level).toBe(level+1);
  }
  expect(r.state.ended).toBe(true);expect(r.won()).toBe(true);
});
test('Android touch can rotate a vane and return to the library',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Windmill Relay');
  await page.getByRole('button',{name:'Play Pocket Windmill Relay',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*70/360,y:b.height*170/450}});
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});