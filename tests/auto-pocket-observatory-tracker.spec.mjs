import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-observatory-tracker.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',pink:'#f0f',white:'#fff',muted:'#aaa'},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(w){if(state.ended)return;result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}

test('records three centered stars and awards 300 points',()=>{
  const r=boot();
  for(let i=0;i<3;i++){
    r.state.x=r.state.star.x;r.state.y=r.state.star.y;
    r.game.action('capture');
  }
  expect(r.result()).toBe(true);
  expect(r.state.score).toBe(300);
});

test('three blurred exposures end the session',()=>{
  const r=boot();
  for(let i=0;i<3;i++){r.state.x=48;r.state.y=360;r.game.action('capture');}
  expect(r.result()).toBe(false);
  expect(r.state.plates).toBe(0);
});

test('nudges are bounded and stars drift during updates',()=>{
  const r=boot(),before=r.state.star.x;
  r.game.action('left');r.game.action('up');
  expect(r.state.x).toBe(162);expect(r.state.y).toBe(207);
  r.game.update(1);
  expect(r.state.star.x).not.toBe(before);
  for(let i=0;i<30;i++)r.game.action('left');
  expect(r.state.x).toBe(48);
});

test('timeout ends the observation window',()=>{
  const r=boot();r.game.timeout();
  expect(r.result()).toBe(false);
});

test('Android touchscreen nudges the mount and captures a centered star',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Observatory Tracker');
  await page.getByRole('button',{name:'Play Pocket Observatory Tracker',exact:true}).tap();
  for(let i=0;i<4;i++)await page.getByRole('button',{name:'▶',exact:true}).tap();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'▲',exact:true}).tap();
  await page.getByRole('button',{name:'CAPTURE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('100');
});
