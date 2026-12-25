import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-mycelium-networker.js',import.meta.url),'utf8');
const roots=[[0,1],[1,1],[2,1],[2,0],[3,0],[2,2],[3,2],[2,3],[3,3]];
const scrambles=[[1,2,3,1,2,3,1,2,3],[2,1,3,2,1,3,2,1,3],[3,2,1,3,2,1,3,2,1]];
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null};
  const api={state,colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',pink:'#f0a',muted:'#888'},
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result.outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,result,metadata,buttons:()=>buttons};
}
function coords(stage,x,y){return stage===1?[3-x,y]:stage===2?[3-x,3-y]:[x,y];}
function solveStage(run,stage,tap){
  for(let i=0;i<roots.length;i++){
    const [x,y]=coords(stage,...roots[i]),turns=(4-scrambles[stage][i])%4;
    for(let n=0;n<turns;n++)tap(x,y);
  }
}
test('registers one strategy game with touch-first network controls',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Mycelium Networker');
  expect(g.buttons().map(b=>b[1])).toEqual(['test','reset']);g.game.draw();
});
test('three deterministic mycelium maps reconnect every fruiting node for 60 points',()=>{
  const g=boot();
  for(let stage=0;stage<3;stage++){solveStage(g,stage,(x,y)=>g.game.tap(68+x*72,144+y*72));g.game.action('test');}
  expect(g.state.score).toBe(60);expect(g.state.stage).toBe(3);expect(g.result.outcome?.won).toBe(true);
});
test('three failed network tests end the survey and empty cells ignore taps',()=>{
  const g=boot();g.game.tap(350,440);g.game.action('test');g.game.action('test');g.game.action('test');
  expect(g.state.misses).toBe(3);expect(g.result.outcome?.won).toBe(false);
});
test('reset restores the current scramble without changing score or failed-test count',()=>{
  const g=boot();g.game.tap(68,216);g.game.action('test');g.game.action('reset');
  expect(g.state.misses).toBe(1);expect(g.state.score).toBe(0);expect(g.state.cells[0].turns).toBe(0);
});
test('compact Android touchscreen restores all three networks',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mycelium Networker');
  await page.getByRole('button',{name:'Play Pocket Mycelium Networker',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(let stage=0;stage<3;stage++){
    for(let i=0;i<roots.length;i++){
      const [x,y]=coords(stage,...roots[i]),turns=(4-scrambles[stage][i])%4;
      for(let n=0;n<turns;n++)await canvas.tap({position:{x:box.width*(68+x*72)/360,y:box.height*(144+y*72)/450}});
    }
    await page.locator('#game-controls .control-btn').filter({hasText:'TEST NETWORK'}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#overlay-message')).toContainText(/three living networks restored/i);
});
