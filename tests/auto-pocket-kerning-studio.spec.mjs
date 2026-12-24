import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kerning-studio.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
const plans=[[2,0,3],[0,3,1],[3,2,0]];
function proof(g,target){
  for(let i=0;i<3;i++){
    g.game.action('gap-'+(i+1));
    while(g.state.gaps[i]<target[i])g.game.action('loosen');
    while(g.state.gaps[i]>target[i])g.game.action('tighten');
  }
  g.game.action('proof');
}
test('registers three wordmarks and seven thumb controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Kerning Studio','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['gap-1','gap-2','gap-3','tighten','loosen','proof','restart']);
  expect(g.state.remaining).toBe(110);
});
test('matching all three reference wordmarks wins with a perfect score',()=>{
  const g=boot();for(const p of plans)proof(g,p);
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.mark).toBe(3);
});
test('tightening and loosening respect minimum and maximum spacing',()=>{
  const g=boot();g.game.action('gap-1');
  for(let i=0;i<8;i++)g.game.action('tighten');
  expect(g.state.gaps[0]).toBe(0);
  for(let i=0;i<8;i++)g.game.action('loosen');
  expect(g.state.gaps[0]).toBe(3);
});
test('incorrect proof records a miss without advancing or scoring',()=>{
  const g=boot();g.game.action('proof');
  expect(g.state.misses).toBe(1);expect(g.state.mark).toBe(0);expect(g.state.score).toBe(0);
});
test('three failed proofs end the studio',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('proof');
  expect(g.outcome()?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('restart clears wordmark, spacing, score, misses and timer',()=>{
  const g=boot();proof(g,plans[0]);g.game.action('restart');
  expect(g.state.mark).toBe(0);expect(g.state.gaps).toEqual([1,1,1]);
  expect(g.state.selected).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(110);
});
test('timeout ends an unfinished type session',()=>{
  const g=boot();g.game.update(111);expect(g.outcome()?.won).toBe(false);
});
test('drawing works before and after all wordmarks are approved',()=>{
  const g=boot();g.game.draw();for(const p of plans)proof(g,p);g.game.draw();
  expect(g.outcome()?.won).toBe(true);
});
test('Android compact touchscreen balances all three wordmarks',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kerning Studio');
  await page.getByRole('button',{name:'Play Pocket Kerning Studio',exact:true}).tap();
  const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
  for(const target of plans){
    for(let i=0;i<3;i++){
      await tap('GAP '+(i+1));
      for(let j=1;j<target[i];j++)await tap('LOOSEN');
      for(let j=target[i];j<1;j++)await tap('TIGHTEN');
    }
    await tap('PROOF WORDMARK');
  }
  await expect(page.locator('#score')).toHaveText('60');
});
