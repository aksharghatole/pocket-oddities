import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-aquifer-steward.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[];
  const art=Object.fromEntries(['base','R','T','wrap'].map(k=>[k,()=>{}]));
  const api={state,art,controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,result,game,buttons};
}
function schedule(g,minutes){g.game.action('minutes-'+minutes);g.game.action('inspect');}
test('registers the aquifer scheduling game and six touch controls',()=>{
  const g=setup();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Aquifer Steward','strategy']);
  expect(g.buttons.map(x=>x[1])).toEqual(['minutes-5','minutes-10','minutes-15','minutes-20','inspect','restart']);
  expect(g.state.remaining).toBe(120);
});
test('meets all three demands without exceeding sustainable withdrawal limits',()=>{
  const g=setup();schedule(g,10);schedule(g,15);schedule(g,15);
  expect(g.state.site).toBe(3);expect(g.state.score).toBe(60);expect(g.result.value?.won).toBe(true);
});
test('rejects under-supply and aquifer overdraw',()=>{
  const g=setup();schedule(g,5);expect(g.state.errors).toBe(1);expect(g.state.site).toBe(0);
  schedule(g,15);expect(g.state.errors).toBe(2);expect(g.state.site).toBe(0);
  schedule(g,10);expect(g.state.site).toBe(1);
});
test('three unsafe pumping schedules end the shift',()=>{
  const g=setup();schedule(g,5);schedule(g,5);schedule(g,20);
  expect(g.state.errors).toBe(3);expect(g.result.value?.won).toBe(false);
});
test('restart restores first well, schedule, score, errors and timer',()=>{
  const g=setup();schedule(g,10);g.game.update(15);g.game.action('restart');
  expect(g.state.site).toBe(0);expect(g.state.selected).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.errors).toBe(0);expect(g.state.remaining).toBe(120);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished pumping shift',()=>{
  const g=setup();g.game.update(121);expect(g.result.value?.won).toBe(false);
});
test('320px Android touchscreen completes all three aquifer schedules',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Aquifer Steward');
  await page.getByRole('button',{name:'Play Pocket Aquifer Steward',exact:true}).tap();
  for(const minutes of ['10 MIN','15 MIN','15 MIN']){
    await page.getByRole('button',{name:minutes,exact:true}).tap();
    await page.getByRole('button',{name:'INSPECT SCHEDULE',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
