import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-carbon-capture-operator.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function configure(g,bedA,bedB,temp){
  g.game.action('slot-a');for(let i=0;i<bedA;i++)g.game.action('filter-next');
  g.game.action('slot-b');for(let i=0;i<bedB;i++)g.game.action('filter-next');
  while(g.state.temp<temp)g.game.action('temp-up');
  while(g.state.temp>temp)g.game.action('temp-down');
}
const recipes=[[0,1,80],[2,3,65],[0,2,90]];
test('registers a strategy game with accessible bed, heat and capture controls',()=>{
  const g=boot();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Carbon Capture Operator','strategy']);
  expect(g.buttons().map(b=>b[1])).toEqual(['slot-a','slot-b','filter-next','temp-down','temp-up','capture','restart']);
});
test('correct media recipes and regeneration temperatures capture all habitats for 60 points',()=>{
  const g=boot();for(const [a,b,t] of recipes){configure(g,a,b,t);g.game.action('capture');}
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.stage).toBe(3);
});
test('wrong filter pairing or temperature counts as a failed capture',()=>{
  const g=boot();configure(g,0,0,80);g.game.action('capture');
  expect(g.state.mistakes).toBe(1);expect(g.state.stage).toBe(0);
});
test('three failed capture tests shut down the habitat scrubbers',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('capture');
  expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);
});
test('filter selection cycles independently and temperature stays within limits',()=>{
  const g=boot();g.game.action('slot-b');g.game.action('filter-next');
  expect(g.state.beds).toEqual([0,1]);for(let i=0;i<20;i++)g.game.action('temp-up');
  expect(g.state.temp).toBe(110);for(let i=0;i<30;i++)g.game.action('temp-down');expect(g.state.temp).toBe(40);
});
test('restart restores first habitat, filters, heat, score and timer',()=>{
  const g=boot();configure(g,0,1,80);g.game.action('capture');g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.beds).toEqual([0,0]);expect(g.state.temp).toBe(60);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished capture cycle',()=>{
  const g=boot();g.game.update(121);expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touch controls complete all three capture cycles',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Carbon Capture Operator');
  await page.getByRole('button',{name:'Play Pocket Carbon Capture Operator',exact:true}).tap();
  const press=async(name,count=1)=>{const b=page.getByRole('button',{name,exact:true});for(let i=0;i<count;i++)await b.tap();};
  for(const [a,b,t] of recipes){
    await press('BED A');await press('NEXT FILTER',a);
    await press('BED B');await press('NEXT FILTER',b);
    await press('TEMP +',(t-60)/5);
    await press('CAPTURE TEST');
  }
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
