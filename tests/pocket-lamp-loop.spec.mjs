import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lamp-loop.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T','O','L'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function tap(g,n,i){const a=2*Math.PI*i/n-Math.PI/2;g.tap(180+112*Math.cos(a),222+112*Math.sin(a));}
function solve(mask,n,limit){
  for(let bits=0;bits<(1<<n);bits++){
    const picks=[];for(let i=0;i<n;i++)if(bits&(1<<i))picks.push(i);
    if(picks.length>limit)continue;
    let m=mask;for(const i of picks)m^=(1<<i)^(1<<((i+n-1)%n))^(1<<((i+1)%n));
    if(!m)return picks;
  }
  return null;
}
test('all rings have a solution within budget',()=>{
  const r=boot();
  for(const [n,seed,limit] of [[5,1,3],[6,9,4],[7,21,5]]){
    const picks=solve(seed,n,limit);expect(picks).not.toBeNull();
    for(const i of picks){tap(r.game,n,i);if(r.state.ended)break;}
    r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('reset restores state and repeated failed attempts end play',()=>{
  const r=boot();tap(r.game,5,0);r.game.action('reset');expect(r.state.moves).toBe(0);
  for(let j=0;j<3;j++){tap(r.game,5,0);tap(r.game,5,0);tap(r.game,5,0);}
  expect(r.result()).toBe(false);
});
test('Android touch flips lamps and resets',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lamp Loop');
  await page.getByRole('button',{name:'Play Pocket Lamp Loop',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*180/360,y:box.height*110/450}});
  await page.getByRole('button',{name:'RESET',exact:true}).tap();
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
