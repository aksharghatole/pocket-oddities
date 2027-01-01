import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-gold-leaf-gilder.js',import.meta.url),'utf8');
const panels=[{coats:2,water:1,pressure:2},{coats:3,water:2,pressure:1},{coats:1,water:3,pressure:3}];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},O(){},T(){}},controls(v){buttons=v??[];},
    addScore(v=1){state.score+=v;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
function finishPanel(g,p){
  for(let i=0;i<p.coats;i++)g.game.action('bole-up');
  for(let i=0;i<p.water;i++)g.game.action('water-up');
  for(let i=1;i<p.pressure;i++)g.game.action('pressure-up');
  g.game.action('lay');g.game.action('burnish');
}
test('registers eight touch controls and restores all three panels for 60 points',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Gold Leaf Gilder');
  expect(g.buttons().map(b=>b[1])).toEqual(['bole-up','bole-down','water-up','water-down','pressure-up','pressure-down','lay','burnish']);
  expect(g.state.t).toBe(105);
  panels.forEach(p=>finishPanel(g,p));
  expect(g.result.outcome?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.panel).toBe(3);
});
test('rejects incorrect bole or water preparation and three spoiled leaves end the session',()=>{
  const g=createGame();g.game.init();
  g.game.action('lay');g.game.action('lay');g.game.action('lay');
  expect(g.state.mistakes).toBe(3);expect(g.result.outcome?.won).toBe(false);
});
test('burnishing requires a laid leaf and exact pressure',()=>{
  const g=createGame();g.game.init();
  g.game.action('bole-up');g.game.action('bole-up');g.game.action('water-up');
  g.game.action('pressure-up');g.game.action('pressure-up');g.game.action('lay');g.game.action('burnish');
  expect(g.state.mistakes).toBe(1);expect(g.state.laid).toBe(false);
});
test('controls stay bounded and timeout ends the restoration',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<12;i++){g.game.action('bole-up');g.game.action('water-up');g.game.action('pressure-up');}
  expect(g.state.coats).toBe(4);expect(g.state.water).toBe(4);expect(g.state.pressure).toBe(4);
  g.game.timeout();expect(g.result.outcome?.won).toBe(false);
});
test('restart clears score, panel, mistakes and settings',()=>{
  const g=createGame();g.game.init();finishPanel(g,panels[0]);g.game.init();
  expect(g.state.score).toBe(0);expect(g.state.panel).toBe(0);expect(g.state.mistakes).toBe(0);
  expect(g.state.coats).toBe(0);expect(g.state.water).toBe(0);expect(g.state.pressure).toBe(1);
});
test('compact Android touchscreen completes all three gilding panels',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Gold Leaf Gilder',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(8);
  const tap=async(index,n=1)=>{for(let i=0;i<n;i++)await controls.nth(index).tap();};
  const panel=async(coats,water,pressure)=>{
    await tap(0,coats);await tap(2,water);await tap(4,pressure-1);await tap(6);await tap(7);
  };
  await panel(2,1,2);await panel(3,2,1);await panel(1,3,3);
  await expect(page.getByText(/Three luminous gold panels restored/i)).toBeVisible();
});
