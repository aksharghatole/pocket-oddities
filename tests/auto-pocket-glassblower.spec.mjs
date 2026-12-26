import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-glassblower.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,result:()=>result};
}
function setRecipe(game,recipe){
  for(let i=3;i<recipe.heat;i++)game.action('heatUp');
  for(let i=3;i>recipe.heat;i--)game.action('heatDown');
  for(let i=3;i<recipe.air;i++)game.action('airUp');
  for(let i=3;i>recipe.air;i--)game.action('airDown');
  for(let i=0;i<recipe.spin;i++)game.action('spinRight');
  for(let i=0;i>recipe.spin;i--)game.action('spinLeft');
  game.action('shape');
}
const recipes=[{heat:4,air:2,spin:1},{heat:3,air:4,spin:-1},{heat:5,air:2,spin:0}];

test('registers a glass shaping game with thumb-friendly furnace controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Glassblower');
  expect(g.api.buttons.map(x=>x[0])).toEqual(['HEAT +','HEAT −','AIR +','AIR −','SPIN LEFT','SPIN RIGHT','SHAPE','RESTART']);
});
test('matches all three recipes and completes with 60 points',()=>{
  const g=boot();
  for(const recipe of recipes)setRecipe(g.game,recipe);
  expect(g.result().won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.round).toBe(3);
});
test('rejects incorrect recipes and ends after three cracked vessels',()=>{
  const g=boot();
  g.game.action('shape');g.game.action('shape');g.game.action('shape');
  expect(g.state.errors).toBe(3);
  expect(g.result().won).toBe(false);
});
test('heat, air and rotation stay within safe furnace controls',()=>{
  const g=boot();
  for(let i=0;i<8;i++){g.game.action('heatUp');g.game.action('airDown');g.game.action('spinRight');}
  expect(g.state.heat).toBe(5);
  expect(g.state.air).toBe(1);
  expect(g.state.spin).toBe(2);
  for(let i=0;i<8;i++){g.game.action('heatDown');g.game.action('airUp');g.game.action('spinLeft');}
  expect(g.state.heat).toBe(1);
  expect(g.state.air).toBe(5);
  expect(g.state.spin).toBe(-2);
});
test('restart restores a fresh glassworks shift after a failure',()=>{
  const g=boot();g.game.action('shape');g.game.action('shape');g.game.action('shape');
  g.game.action('restart');
  expect(g.state.ended).toBe(false);
  expect(g.state.round).toBe(0);
  expect(g.state.score).toBe(0);
  expect(g.state.heat).toBe(3);
  expect(g.state.air).toBe(3);
  expect(g.state.spin).toBe(0);
  expect(g.state.errors).toBe(0);
});
test('timeout and elapsed time end the shift',()=>{
  const g=boot();g.game.update(121);
  expect(g.result().won).toBe(false);
  expect(g.state.remaining).toBe(0);
  const h=boot();h.game.timeout();expect(h.result().won).toBe(false);
});
test('compact Android touchscreen shapes all three glass vessels',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Glassblower');
  await page.getByRole('button',{name:'Play Pocket Glassblower',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('HEAT +');await tap('AIR −');await tap('SPIN RIGHT');await tap('SHAPE');
  await tap('AIR +');await tap('SPIN LEFT');await tap('SHAPE');
  await tap('HEAT +');await tap('HEAT +');await tap('AIR −');await tap('SHAPE');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Glassblower');
  await expect(page.locator('#score')).toHaveText('60');
});
