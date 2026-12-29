import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-kite-tuner.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false,elapsed:0};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:Object.fromEntries(['base','R','O','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},addScore(value=1){state.score+=value;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
test('registers the kite tuner and its six touch controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Kite Tuner');
  expect(g.buttons().map(x=>x[0])).toEqual(['BRIDLE −','BRIDLE +','TAIL −','TAIL +','LAUNCH KITE','RESTART']);
  expect(g.state.t).toBe(105);
});
test('three correct trims earn exactly 60 points',()=>{
  const g=boot();
  g.game.action('tail-up');g.game.action('launch');
  expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);
  g.game.action('bridle-up');g.game.action('tail-down');g.game.action('launch');
  expect(g.state.round).toBe(2);expect(g.state.score).toBe(40);
  g.game.action('bridle-down');g.game.action('tail-down');g.game.action('launch');
  expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('unstable launches count as misses without advancing',()=>{
  const g=boot();g.game.action('launch');
  expect(g.state.errors).toBe(1);expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
});
test('three unstable launches end the session',()=>{
  const g=boot();g.game.action('launch');g.game.action('launch');g.game.action('launch');
  expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('trim controls stay within bounds and restart restores defaults',()=>{
  const g=boot();
  for(let i=0;i<8;i++){g.game.action('bridle-up');g.game.action('tail-up');}
  expect(g.state.bridle).toBe(3);expect(g.state.tail).toBe(4);
  g.game.action('restart');
  expect(g.state.bridle).toBe(2);expect(g.state.tail).toBe(2);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.ended).toBe(false);
});
test('timer ends the flight window',()=>{
  const g=boot();g.game.update(106);
  expect(g.outcome()?.won).toBe(false);expect(g.state.ended).toBe(true);
});
test('draws the kite, wind report and trim meters',()=>{
  const g=boot();const calls=[];
  let f;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,create)=>{f=create;}}}},{timeout:1000});
  const api={state:{score:0,ended:false},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:{base(){},R(...a){calls.push(['R',...a]);},O(...a){calls.push(['O',...a]);},L(...a){calls.push(['L',...a]);},T(...a){calls.push(['T',...a]);}},
    controls(){},addScore(){},beep(){},finish(){}};
  const game=f(api);game.init();game.draw();
  expect(calls.some(x=>x[0]==='T'&&x[1]==='WIND REPORT')).toBe(true);
  expect(calls.filter(x=>x[0]==='L').length).toBeGreaterThan(4);
});
test('320px Android touchscreen completes all three stable flights',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kite Tuner');
  await page.getByRole('button',{name:'Play Pocket Kite Tuner',exact:true}).tap();
  await page.getByRole('button',{name:'TAIL +',exact:true}).tap();
  await page.getByRole('button',{name:'LAUNCH KITE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'BRIDLE +',exact:true}).tap();
  await page.getByRole('button',{name:'TAIL −',exact:true}).tap();
  await page.getByRole('button',{name:'LAUNCH KITE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button',{name:'BRIDLE −',exact:true}).tap();
  await page.getByRole('button',{name:'TAIL −',exact:true}).tap();
  await page.getByRole('button',{name:'LAUNCH KITE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
