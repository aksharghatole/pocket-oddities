import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-hydroponics-lab.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function tune(g,steps){
  for(const [name,count] of steps)for(let i=0;i<count;i++)g.game.action(name);
  g.game.action('test');
}
const recipes=[
  [['nutrient',3],['acid',3]],
  [['flush',3]],
  [['nutrient',3],['acid',3]]
];
test('registers four solution controls, test, and restart',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Hydroponics Lab','strategy']);
  expect(g.buttons().map(b=>b[1])).toEqual(['nutrient','flush','acid','base','test','restart']);
  expect(g.state.ec).toBe(1.0);expect(g.state.ph).toBe(6.8);
});
test('balances all three crop beds with distinct EC and pH recipes',()=>{
  const g=boot();for(const recipe of recipes)tune(g,recipe);
  expect(g.outcome()?.won).toBe(true);expect(g.state.bed).toBe(3);
  expect(g.state.score).toBe(60);g.game.draw();
});
test('nutrient and acid bring the first bed into its target bands',()=>{
  const g=boot();tune(g,recipes[0]);
  expect(g.state.bed).toBe(1);expect(g.state.score).toBe(20);
  expect(g.state.ec).toBe(2.0);expect(g.state.ph).toBe(5.4);
});
test('flush reduces EC and moves acidic solution toward neutral target',()=>{
  const g=boot();g.state.bed=1;g.game.init();g.state.bed=1;
  g.state.ec=2.0;g.state.ph=5.4;
  g.game.action('flush');g.game.action('flush');g.game.action('flush');
  expect(g.state.ec).toBeCloseTo(1.4);expect(g.state.ph).toBeCloseTo(6.0);
  g.game.action('test');expect(g.state.bed).toBe(2);
});
test('three incorrect solution tests end the greenhouse run',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('test');
  expect(g.outcome()?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('restart restores first-bed readings, score, misses and timer',()=>{
  const g=boot();tune(g,recipes[0]);g.game.action('restart');
  expect(g.state.bed).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.ec).toBe(1.0);expect(g.state.ph).toBe(6.8);
  expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(110);
});
test('timeout fails an unfinished greenhouse shift',()=>{
  const g=boot();g.game.update(111);expect(g.outcome()?.won).toBe(false);
});
test('Android compact touchscreen can tune and test all three beds',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hydroponics Lab');
  await page.getByRole('button',{name:'Play Pocket Hydroponics Lab',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');
  await expect(c).toHaveCount(6);
  for(let i=0;i<3;i++)await c.filter({hasText:'NUTRIENT'}).tap();
  for(let i=0;i<3;i++)await c.filter({hasText:'ACID'}).tap();
  await c.filter({hasText:'TEST BED'}).tap();
  for(let i=0;i<3;i++)await c.filter({hasText:'FLUSH'}).tap();
  await c.filter({hasText:'TEST BED'}).tap();
  for(let i=0;i<3;i++)await c.filter({hasText:'NUTRIENT'}).tap();
  for(let i=0;i<3;i++)await c.filter({hasText:'ACID'}).tap();
  await c.filter({hasText:'TEST BED'}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
