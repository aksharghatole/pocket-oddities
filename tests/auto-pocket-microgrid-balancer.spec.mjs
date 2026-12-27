import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-microgrid-balancer.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory,outcome=null;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},buttons=[];
  const api={state,art:Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){buttons.splice(0,buttons.length,...rows);},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  const game=factory(api);game.init();return{metadata,state,buttons,game,outcome:()=>outcome};
}
function choose(g,indices){for(const i of indices)g.game.action('load-'+i);g.game.action('dispatch');}
test('registers a strategy game with five load controls and dispatch actions',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Microgrid Balancer','strategy']);
  expect(g.buttons.map(x=>x[1])).toEqual(['load-0','load-1','load-2','load-3','load-4','dispatch','clear','restart']);
});
test('balances all three grids for exactly 60 points',()=>{
  const g=setup();choose(g,[0,1,2]);choose(g,[0,1,3]);choose(g,[0,1,2,3]);
  expect(g.state.round).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('requires essential services before dispatch',()=>{
  const g=setup();choose(g,[1,2]);expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
});
test('rejects demand below minimum and above generation budget',()=>{
  const g=setup();choose(g,[0]);expect(g.state.misses).toBe(1);
  choose(g,[0,1,3]);expect(g.state.misses).toBe(2);
});
test('three failed dispatches end the shift',()=>{
  const g=setup();for(let i=0;i<3;i++)choose(g,[1,2]);
  expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('required loads cannot be switched off and clear removes optional loads',()=>{
  const g=setup();g.game.action('load-0');expect(g.state.selected).toContain(0);
  g.game.action('load-1');g.game.action('clear');expect(g.state.selected).toEqual([]);
});
test('restart resets score, round, mistakes and timer',()=>{
  const g=setup();choose(g,[0,1,2]);g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(105);
});
test('timeout ends the control shift and finished games ignore input',()=>{
  const g=setup();g.game.update(106);expect(g.outcome()?.won).toBe(false);
  g.game.action('load-1');expect(g.state.selected).toEqual([]);
});
test('320px Android touchscreen balances all three island grids',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Microgrid Balancer');
  await page.getByRole('button',{name:'Play Pocket Microgrid Balancer',exact:true}).tap();
  for(const indices of [[0,1,2],[0,1,3],[0,1,2,3]]){
    for(const i of indices)await page.getByRole('button',{name:['CLINIC · 5 kW','WATER PUMP · 4 kW','HOMES · 3 kW','WORKSHOP · 5 kW','EV CHARGER · 4 kW','HOSPITAL · 6 kW','COOLING CENTRE · 5 kW','BAKERY · 3 kW','STREETLIGHTS · 2 kW','WATER PUMP · 4 kW','RADIO BEACON · 3 kW','EMERGENCY LIGHTS · 2 kW','WATER PUMP · 3 kW','HOMES · 2 kW','TELECOM RELAY · 3 kW'][i+(indices===undefined?0:0)]||new RegExp('LOAD '+i)).tap().catch(()=>{});
    await page.getByRole('button',{name:'DISPATCH POWER',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
