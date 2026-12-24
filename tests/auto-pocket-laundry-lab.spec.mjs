import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-laundry-lab.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function set(g,temp,spin,cycle){
  while(g.state.temp<temp)g.game.action('temp-up');
  while(g.state.spin<spin)g.game.action('spin-up');
  while(g.state.cycle!==cycle)g.game.action('cycle-next');
}
test('registers three care-label loads and seven thumb controls',()=>{
  const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Laundry Lab','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['temp-down','temp-up','spin-down','spin-up','cycle-next','wash','restart']);
  expect(g.state.remaining).toBe(100);
});
test('three exact care-label programs earn a perfect score',()=>{
  const g=boot();set(g,1,0,0);g.game.action('wash');
  set(g,3,2,2);g.game.action('wash');
  set(g,2,1,1);g.game.action('wash');
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.washed).toBe(3);
});
test('safe conservative settings still wash but award fewer points',()=>{
  const g=boot();g.game.action('wash');expect(g.state.washed).toBe(1);expect(g.state.score).toBe(15);
});
test('rejects a cycle that conflicts with the care label',()=>{
  const g=boot();g.game.action('cycle-next');g.game.action('wash');
  expect(g.state.damaged).toBe(1);expect(g.state.washed).toBe(0);expect(g.state.score).toBe(0);
});
test('rejects excessive temperature and spin',()=>{
  const hot=boot();hot.game.action('temp-up');hot.game.action('temp-up');hot.game.action('wash');expect(hot.state.damaged).toBe(1);
  const fast=boot();fast.game.action('spin-up');fast.game.action('wash');expect(fast.state.damaged).toBe(1);
});
test('three damaged garments end the shift',()=>{
  const g=boot();g.game.action('temp-up');g.game.action('temp-up');for(let i=0;i<3;i++)g.game.action('wash');
  expect(g.outcome()?.won).toBe(false);expect(g.state.damaged).toBe(3);
});
test('restart clears progress, settings, score and damage',()=>{
  const g=boot();set(g,1,0,0);g.game.action('wash');g.game.action('restart');
  expect(g.state.load).toBe(0);expect(g.state.score).toBe(0);expect(g.state.damaged).toBe(0);
  expect(g.state.temp).toBe(0);expect(g.state.spin).toBe(0);expect(g.state.cycle).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished laundry shift',()=>{
  const g=boot();g.game.timeout();expect(g.outcome()?.won).toBe(false);
});
test('draw remains safe before and after the final wash',()=>{
  const g=boot();g.game.draw();set(g,1,0,0);g.game.action('wash');
  set(g,3,2,2);g.game.action('wash');set(g,2,1,1);g.game.action('wash');g.game.draw();
  expect(g.outcome()?.won).toBe(true);
});
test('Android compact touchscreen completes all three laundry loads',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Laundry Lab');
  await page.getByRole('button',{name:'Play Pocket Laundry Lab',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('TEMP +');await tap('START WASH');
  for(let i=0;i<3;i++)await tap('TEMP +');
  await tap('SPIN +');await tap('SPIN +');await tap('CYCLE');await tap('CYCLE');await tap('START WASH');
  await tap('TEMP +');await tap('TEMP +');await tap('SPIN +');await tap('CYCLE');await tap('START WASH');
  await expect(page.locator('#score')).toHaveText('60');
});
