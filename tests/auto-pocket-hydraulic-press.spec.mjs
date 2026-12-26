import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-hydraulic-press.js',import.meta.url),'utf8');
const specs=[[2,3],[4,2],[3,5]];
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,result:()=>result};
}
function setGauge(g,name,target){
  while(g.state[name]<target)g.game.action(name+'-up');
  while(g.state[name]>target)g.game.action(name+'-down');
}
function finishJob(g,[force,dwell]){
  setGauge(g,'force',force);setGauge(g,'dwell',dwell);g.game.action('press');
}
test('registers an accessible hydraulic calibration game',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Hydraulic Press','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['force-down','force-up','dwell-down','dwell-up','press','restart']);
  expect(g.state.remaining).toBe(115);
});
test('forms all three materials for a 60 point perfect score',()=>{
  const g=boot();for(const spec of specs)finishJob(g,spec);
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.job).toBe(3);
});
test('rejects incorrect force or dwell without advancing the job',()=>{
  const g=boot();g.game.action('press');
  expect(g.state.errors).toBe(1);expect(g.state.job).toBe(0);
  finishJob(g,specs[0]);expect(g.state.job).toBe(1);
});
test('three rejected press cycles stop production',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('press');
  expect(g.result().won).toBe(false);expect(g.state.errors).toBe(3);
});
test('gauge limits stay between one and five',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action('force-up');
  for(let i=0;i<8;i++)g.game.action('dwell-down');
  expect(g.state.force).toBe(5);expect(g.state.dwell).toBe(1);
});
test('restart resets job, gauges, errors, score and timer',()=>{
  const g=boot();finishJob(g,specs[0]);g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.force).toBe(3);expect(g.state.dwell).toBe(3);
  expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(115);
});
test('timeout ends an unfinished production shift',()=>{
  const g=boot();g.game.update(116);expect(g.result().won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three calibration jobs',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hydraulic Press');
  await page.getByRole('button',{name:'Play Pocket Hydraulic Press',exact:true}).tap();
  const tapUntil=async(label,count)=>{for(let i=0;i<count;i++)await page.getByRole('button',{name:label,exact:true}).tap();};
  await tapUntil('FORCE −',1);await tapUntil('DWELL −',0);await tapUntil('TEST CYCLE',1);
  await tapUntil('FORCE +',1);await tapUntil('DWELL −',1);await tapUntil('TEST CYCLE',1);
  await tapUntil('DWELL +',2);await tapUntil('TEST CYCLE',1);
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Hydraulic Press');
});
