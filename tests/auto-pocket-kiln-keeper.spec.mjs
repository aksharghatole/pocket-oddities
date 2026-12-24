// Kiln Keeper regression and compact Android touch coverage.
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-kiln-keeper.js',import.meta.url),'utf8');
const recipes=[
  [[2,1],[3,2],[4,3]],
  [[1,3],[2,2],[3,1]],
  [[2,2],[3,3],[4,1]]
];
function boot(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const result={outcome:null,draws:[]};
  const api={
    state,art:{base(){},R(...v){result.draws.push(['R',...v]);},O(...v){result.draws.push(['O',...v]);},T(...v){result.draws.push(['T',...v]);}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  const game=factory(api);game.init();
  return {game,state,api,result,metadata,buttons:()=>buttons};
}
function dial(g,heat,air){
  while(g.state.heat<heat)g.game.action('heat-up');
  while(g.state.heat>heat)g.game.action('heat-down');
  while(g.state.air<air)g.game.action('air-up');
  while(g.state.air>air)g.game.action('air-down');
}
function fireRecipe(g,recipe=recipes){
  for(const piece of recipe)for(const [heat,air] of piece){dial(g,heat,air);g.game.action('fire');}
}
test('registers a strategy game with thumb-sized heat, air, fire and restart controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,3)).toEqual(['Pocket Kiln Keeper','strategy','🏺']);
  expect(g.buttons().map(b=>b[0])).toEqual(['HEAT DOWN','HEAT UP','AIR DOWN','AIR UP','FIRE STAGE','RESTART']);
});
test('the exact nine-stage firing schedule completes all three pieces for 60 points',()=>{
  const g=boot();fireRecipe(g);
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.misses).toBe(0);
  g.game.draw();
});
test('a mismatched stage cracks only its piece and consumes one strike',()=>{
  const g=boot();
  g.game.action('heat-up');g.game.action('fire');
  expect(g.state.misses).toBe(1);
  expect(g.state.pieceClean).toBe(false);
  expect(g.state.piece).toBe(0);
});
test('three incorrect firings end the shift immediately',()=>{
  const g=boot();
  for(let i=0;i<3;i++){g.game.action('fire');}
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.misses).toBe(3);
});
test('heat and airflow dials stay within their physical range',()=>{
  const g=boot();
  for(let i=0;i<8;i++){g.game.action('heat-up');g.game.action('air-down');}
  expect(g.state.heat).toBe(5);
  expect(g.state.air).toBe(1);
});
test('a cracked first piece can be followed by two perfect pieces and a lower score',()=>{
  const g=boot();
  g.game.action('fire');
  for(const [heat,air] of recipes[0].slice(1)){dial(g,heat,air);g.game.action('fire');}
  for(const piece of recipes.slice(1))for(const [heat,air] of piece){dial(g,heat,air);g.game.action('fire');}
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(40);
  expect(g.state.misses).toBe(1);
});
test('restart restores the first firing card, clean dials, score and timer',()=>{
  const g=boot();g.game.action('heat-up');g.game.action('fire');g.game.action('restart');
  expect(g.state.piece).toBe(0);expect(g.state.stage).toBe(0);
  expect(g.state.heat).toBe(2);expect(g.state.air).toBe(2);
  expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(125);
});
test('timeout and terminal rendering are safe',()=>{
  const g=boot();g.game.timeout();expect(g.result.outcome?.won).toBe(false);g.game.draw();
  const w=boot();fireRecipe(w);expect(w.result.outcome?.won).toBe(true);w.game.draw();
});
test('compact Android touchscreen controls fire all nine stages',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kiln Keeper');
  await page.getByRole('button',{name:'Play Pocket Kiln Keeper',exact:true}).tap();
  const upHeat=page.getByRole('button',{name:'HEAT UP',exact:true});
  const downHeat=page.getByRole('button',{name:'HEAT DOWN',exact:true});
  const upAir=page.getByRole('button',{name:'AIR UP',exact:true});
  const downAir=page.getByRole('button',{name:'AIR DOWN',exact:true});
  const fire=page.getByRole('button',{name:'FIRE STAGE',exact:true});
  let heat=2,air=2;
  for(const piece of recipes)for(const [targetHeat,targetAir] of piece){
    while(heat<targetHeat){await upHeat.tap();heat++;}
    while(heat>targetHeat){await downHeat.tap();heat--;}
    while(air<targetAir){await upAir.tap();air++;}
    while(air>targetAir){await downAir.tap();air--;}
    await fire.tap();
    if(targetHeat===4||targetHeat===3&&targetAir===1){/* next piece resets both dials */}
    if((targetHeat===4&&targetAir===3)||(targetHeat===3&&targetAir===1)||(targetHeat===4&&targetAir===1)){heat=2;air=2;}
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});