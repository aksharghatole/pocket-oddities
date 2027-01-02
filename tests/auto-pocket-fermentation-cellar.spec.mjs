import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fermentation-cellar.js',import.meta.url),'utf8');
const recipes=[{temp:18,salt:2},{temp:24,salt:1.5},{temp:20,salt:3}];
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},out={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;out.value={won,message};}};
 const game=factory(api);game.init();return{metadata,state,out,game,buttons};
}
function configure(g,r){
 const tempAction=r.temp<20?'temp-down':'temp-up';
 for(let i=0;i<Math.abs(r.temp-20);i++)g.game.action(tempAction);
 const saltAction=r.salt<1?'salt-down':'salt-up';
 for(let i=0;i<Math.round(Math.abs(r.salt-1)/.5);i++)g.game.action(saltAction);
}
function finishRecipe(g,r){
 configure(g,r);g.game.action('start');g.game.update(2.5);
 g.game.action('temp-down');g.game.update(2.5);
}
test('registers a strategy game with six touch controls',()=>{
 const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Fermentation Cellar','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['temp-down','temp-up','salt-down','salt-up','start','restart']);
 expect(g.state.remaining).toBe(100);
});
test('starts only when temperature and brine match the recipe',()=>{
 const g=setup();g.game.action('start');expect(g.state.active).toBe(false);
 configure(g,recipes[0]);g.game.action('start');expect(g.state.active).toBe(true);
});
test('completes three live ferments for 60 points',()=>{
 const g=setup();for(const r of recipes)finishRecipe(g,r);
 expect(g.out.value?.won).toBe(true);expect(g.state.recipe).toBe(3);expect(g.state.score).toBe(60);
});
test('cellar drift pauses progress until temperature is corrected',()=>{
 const g=setup();configure(g,recipes[0]);g.game.action('start');g.game.update(2.5);
 expect(g.state.temp).not.toBe(recipes[0].temp);expect(g.state.progress).toBe(2.5);
 g.game.action('temp-down');expect(g.state.temp).toBe(recipes[0].temp);
});
test('out-of-band culture can spoil and reset the crock',()=>{
 const g=setup();configure(g,recipes[0]);g.game.action('start');g.game.action('temp-up');
 g.game.update(6);expect(g.state.rejects).toBe(1);expect(g.state.active).toBe(false);
});
test('three spoiled batches end the shift',()=>{
 const g=setup();for(let n=0;n<3;n++){
  const r=recipes[g.state.recipe];configure(g,r);g.game.action('start');g.game.action('temp-up');g.game.update(6);
 }
 expect(g.out.value?.won).toBe(false);expect(g.state.rejects).toBe(3);
});
test('restart restores the first recipe and resets score and timer',()=>{
 const g=setup();finishRecipe(g,recipes[0]);g.game.action('restart');
 expect(g.state.recipe).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(100);
 expect(g.state.temp).toBe(20);expect(g.state.salt).toBe(1);
});
test('timeout ends an unfinished cellar shift',()=>{
 const g=setup();g.game.update(101);expect(g.out.value?.won).toBe(false);
});
test('Android-sized touchscreen completes all three recipes',{timeout:90000},async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fermentation Cellar');
 await page.getByRole('button',{name:'Play Pocket Fermentation Cellar',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Fermentation Cellar');
 const configs=[{down:2,up:0,saltUp:2},{down:0,up:4,saltUp:1},{down:0,up:0,saltUp:4}];
 for(let i=0;i<configs.length;i++){
  const c=configs[i];
  for(let n=0;n<c.down;n++)await page.getByRole('button',{name:'TEMP −1°',exact:true}).tap();
  for(let n=0;n<c.up;n++)await page.getByRole('button',{name:'TEMP +1°',exact:true}).tap();
  for(let n=0;n<c.saltUp;n++)await page.getByRole('button',{name:'BRINE +0.5%',exact:true}).tap();
  await page.getByRole('button',{name:'START FERMENT',exact:true}).tap();
  await page.waitForTimeout(2600);
  await page.getByRole('button',{name:'TEMP −1°',exact:true}).tap();
  await page.waitForTimeout(2600);
  // The second 2.5s drift reverses direction. If floating-frame timing
  // leaves the stable counter just short of five seconds, correct that
  // second one-degree drift too rather than starting the next recipe early.
  const earned = String((i + 1) * 20);
  if ((await page.locator('#score').textContent()) !== earned) {
   await page.getByRole('button',{name:'TEMP +1°',exact:true}).tap();
   await page.waitForTimeout(400);
  }
  await expect(page.locator('#score')).toHaveText(earned);
  if(i<2)await expect(page.locator('#game-title')).toHaveText('Pocket Fermentation Cellar');
 }
 await expect(page.locator('#score')).toHaveText('60');
});
