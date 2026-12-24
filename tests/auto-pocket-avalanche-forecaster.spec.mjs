import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-avalanche-forecaster.js',import.meta.url),'utf8');
const ratings=['low','moderate','high','extreme'];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,outcome:()=>outcome};
}
function complete(g){for(const rating of ratings)g.game.action(rating);}
test('registers the forecast game and five accessible controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Avalanche Forecaster','strategy']);
  expect(g.buttons.map(b=>b[1])).toEqual(['low','moderate','high','extreme','restart']);
});
test('rates all four reports and earns the perfect 80 points',()=>{
  const g=boot();complete(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(80);
  expect(g.state.report).toBe(4);
});
test('rejects a rating that ignores the combined snowpack signals',()=>{
  const g=boot();g.game.action('extreme');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.report).toBe(0);
  expect(g.state.score).toBe(0);
});
test('three incorrect ratings end the forecasting shift',()=>{
  const g=boot();
  for(let i=0;i<3;i++)g.game.action('high');
  expect(g.outcome()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});
test('restart resets progress, errors, score and timer',()=>{
  const g=boot();g.game.action('low');g.game.action('high');g.game.action('restart');
  expect(g.state.report).toBe(0);
  expect(g.state.mistakes).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.remaining).toBe(105);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished forecast',()=>{
  const g=boot();g.game.update(106);
  expect(g.outcome()?.won).toBe(false);
  expect(g.state.remaining).toBe(0);
});
test('canvas tap zones select each of the four hazard ratings',()=>{
  const g=boot();
  for(let i=0;i<4;i++){
    g.game.tap(18+i*81+38,370);
    expect(g.state.report).toBe(i+1);
  }
  expect(g.outcome()?.won).toBe(true);
});
test('draw stays safe before and after terminal victory',()=>{
  const g=boot();g.game.draw();complete(g);g.game.draw();
  expect(g.outcome()?.won).toBe(true);
});
test('compact Android touch controls complete all four forecasts',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Avalanche Forecaster');
  await page.getByRole('button',{name:'Play Pocket Avalanche Forecaster',exact:true}).tap();
  for(const rating of ['LOW','MODERATE','HIGH','EXTREME']){
    await page.getByRole('button',{name:rating,exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('80');
});
