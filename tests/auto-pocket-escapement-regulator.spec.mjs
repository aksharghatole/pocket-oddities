import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-escapement-regulator.js',import.meta.url),'utf8');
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
test('registers the regulator and six touch controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Escapement Regulator');
  expect(g.buttons().map(x=>x[0])).toEqual(['LENGTH −','LENGTH +','BEAT −','BEAT +','TEST CLOCK','RESTART']);
  expect(g.state.t).toBe(110);
});
test('three calibrated movements earn exactly 60 points',()=>{
  const g=boot();
  g.game.action('length-down');g.game.action('beat-down');g.game.action('test');
  expect(g.state.score).toBe(20);expect(g.state.round).toBe(1);
  g.game.action('length-up');g.game.action('beat-up');g.game.action('test');
  expect(g.state.score).toBe(40);expect(g.state.round).toBe(2);
  g.game.action('test');
  expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('incorrect rate or beat records a miss without advancing',()=>{
  const g=boot();g.game.action('test');
  expect(g.state.errors).toBe(1);expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.rate).toBe(12);expect(g.state.beatError).toBe(8);
});
test('three failed timing tests end the session',()=>{
  const g=boot();g.game.action('test');g.game.action('test');g.game.action('test');
  expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('adjustments are bounded and restart restores calibration defaults',()=>{
  const g=boot();
  for(let i=0;i<8;i++){g.game.action('length-up');g.game.action('beat-up');}
  expect(g.state.length).toBe(5);expect(g.state.beat).toBe(2);
  for(let i=0;i<8;i++){g.game.action('length-down');g.game.action('beat-down');}
  expect(g.state.length).toBe(1);expect(g.state.beat).toBe(-2);
  g.game.action('restart');
  expect(g.state.length).toBe(3);expect(g.state.beat).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.ended).toBe(false);
});
test('timer ends the calibration session',()=>{
  const g=boot();g.game.update(111);
  expect(g.outcome()?.won).toBe(false);expect(g.state.ended).toBe(true);
});
test('draws clock face, pendulum and timing diagnostics',()=>{
  const calls=[];let factory;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,create)=>{factory=create;}}}},{timeout:1000});
  const api={state:{score:0,ended:false,round:0,errors:0,t:110,length:3,beat:0,rate:0,beatError:0,feedback:'',note:'Tune clock'},
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:{base(){},R(...a){calls.push(['R',...a]);},O(...a){calls.push(['O',...a]);},L(...a){calls.push(['L',...a]);},T(...a){calls.push(['T',...a]);}},
    controls(){},addScore(){},beep(){},finish(){}};
  const game=factory(api);game.init();game.draw();
  expect(calls.some(x=>x[0]==='T'&&x[1]==='ESCAPEMENT REGULATOR')).toBe(true);
  expect(calls.filter(x=>x[0]==='O').length).toBeGreaterThan(10);
});
test('320px Android touchscreen calibrates all three clocks',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Escapement Regulator');
  await page.getByRole('button',{name:'Play Pocket Escapement Regulator',exact:true}).tap();
  await page.getByRole('button',{name:'LENGTH −',exact:true}).tap();
  await page.getByRole('button',{name:'BEAT −',exact:true}).tap();
  await page.getByRole('button',{name:'TEST CLOCK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'LENGTH +',exact:true}).tap();
  await page.getByRole('button',{name:'BEAT +',exact:true}).tap();
  await page.getByRole('button',{name:'TEST CLOCK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button',{name:'TEST CLOCK',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
