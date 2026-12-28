import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-reaction-balancer.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false},buttons=[];
  const api={state,art:Object.fromEntries(['base','R','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){buttons.splice(0,buttons.length,...rows);},
    addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{metadata,state,buttons,game,outcome:()=>outcome};
}
function tapPlus(g,index,count=1){for(let i=0;i<count;i++)g.game.tap(90+index*120,260);}
function check(g){g.game.tap(180,360);}
function solve(g,counts){
  for(let i=0;i<3;i++)tapPlus(g,i,counts[i]-1);
  check(g);
}
test('registers one puzzle pack with equation-check and restart controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Reaction Balancer','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['check','restart']);
});
test('balances water, ammonia and iron oxide for exactly 60 points',()=>{
  const g=boot();solve(g,[2,1,2]);solve(g,[1,3,2]);solve(g,[4,3,2]);
  expect(g.state.stage).toBe(3);expect(g.state.score).toBe(60);
  expect(g.outcome()?.won).toBe(true);
});
test('rejects unbalanced atom totals and ends after three incorrect checks',()=>{
  const g=boot();check(g);check(g);check(g);
  expect(g.state.mistakes).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('accepts only the smallest whole-number ratio',()=>{
  const g=boot();tapPlus(g,0);tapPlus(g,2);tapPlus(g,0);tapPlus(g,2);check(g);
  expect(g.state.mistakes).toBe(1);expect(g.state.stage).toBe(0);
});
test('coefficient controls stay within one and four',()=>{
  const g=boot();for(let i=0;i<8;i++)tapPlus(g,0);expect(g.state.coeff[0]).toBe(4);
  for(let i=0;i<8;i++)g.game.tap(30,260);expect(g.state.coeff[0]).toBe(1);
});
test('restart clears progress and timeout ends an unfinished lab',()=>{
  const g=boot();solve(g,[2,1,2]);g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.coeff).toEqual([1,1,1]);expect(g.state.score).toBe(0);
  for(let i=0;i<480;i++)g.game.update(.25);
  expect(g.outcome()?.won).toBe(false);
});
test('320px Android touchscreen balances all three equations using actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Reaction Balancer');
  await page.getByRole('button',{name:'Play Pocket Reaction Balancer',exact:true}).tap();
  const arena=page.locator('#arena');
  const plus=async(index,count=1)=>{for(let i=0;i<count;i++)await arena.tap({position:{x:90+index*120,y:260}});};
  const verify=()=>arena.tap({position:{x:180,y:360}});
  await plus(0);await plus(2);await verify();
  await plus(1,2);await plus(2);await verify();
  await plus(0,3);await plus(1,2);await plus(2);await verify();
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(await page.locator('#overlay-message').innerText()).toContain('All three reactions balanced');
});
