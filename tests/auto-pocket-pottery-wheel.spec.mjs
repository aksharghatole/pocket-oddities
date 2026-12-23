import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-pottery-wheel.js',import.meta.url),'utf8');
function boot(){
  let meta,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}});
  const state={score:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    controls(b){api.buttons=b;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){result={won,message};state.ended=true;}};
  const game=factory(api);game.init();return{meta,state,api,game,result:()=>result};
}
function shape(g,target){
  for(let band=0;band<3;band++){
    g.game.action(['band-foot','band-belly','band-rim'][band]);
    while(g.state.widths[band]<target[band])g.game.action('wide');
    while(g.state.widths[band]>target[band])g.game.action('narrow');
  }
  g.game.action('fire');
}
test('registers accessible shaping controls and draws the first vessel',()=>{
  const g=boot();g.game.draw();expect(g.meta.slice(0,2)).toEqual(['Pocket Pottery Wheel','strategy']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['band-foot','band-belly','band-rim','narrow','wide','fire','restart']);
  expect(g.state.widths).toEqual([3,3,2]);
});
test('shapes and fires all three calibrated vessels',()=>{
  const g=boot();shape(g,[2,4,3]);shape(g,[3,5,2]);shape(g,[2,5,4]);
  expect(g.result().won).toBe(true);expect(g.state.fired).toBe(3);expect(g.state.score).toBeGreaterThan(135);g.game.draw();
});
test('enforces shaping budget and counts failed firings',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action(i%2===0?'wide':'narrow');expect(g.state.moves).toBe(8);
  g.game.action('wide');expect(g.state.moves).toBe(8);
  for(let i=0;i<3;i++)g.game.action('fire');expect(g.result().won).toBe(false);
});
test('restart restores the first vessel after failure',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('fire');g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.widths).toEqual([3,3,2]);expect(g.state.misses).toBe(0);expect(g.state.ended).toBe(false);
});
test('Android touch controls shape and fire every vessel',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pottery Wheel');
  await page.getByRole('button',{name:'Play Pocket Pottery Wheel',exact:true}).first().tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pottery Wheel');
  for(const [start,target] of [[[3,3,2],[2,4,3]],[[2,4,3],[3,5,2]],[[3,2,3],[2,5,4]]]){
    for(let band=0;band<3;band++){
      await page.getByRole('button',{name:['FOOT','BELLY','RIM'][band],exact:true}).tap();
      const delta=target[band]-start[band];
      for(let i=0;i<Math.abs(delta);i++)await page.getByRole('button',{name:delta>0?'WIDER':'NARROWER',exact:true}).tap();
    }
    await page.getByRole('button',{name:'FIRE POT',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
