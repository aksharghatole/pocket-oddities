import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-electroplating-lab.js',import.meta.url),'utf8');
const targets=[[3,4,3],[3,5,4],[4,5,2]];
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
function tune(g,target){
  const specs=[['current','i-up','i-down'],['duration','time-up','time-down'],['temp','temp-up','temp-down']];
  specs.forEach(([key,up,down],i)=>{while(g.state[key]<target[i])g.game.action(up);while(g.state[key]>target[i])g.game.action(down);});
  g.game.action('plate');
}
test('registers the electroplating lab and accessible controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Electroplating Lab','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['i-down','i-up','time-down','time-up','temp-down','temp-up','plate','restart']);
});
test('plates all three parts to exactly 60 points',()=>{
  const g=setup();for(const target of targets)tune(g,target);
  expect(g.state.job).toBe(3);expect(g.state.score).toBe(60);expect(g.api.result.won).toBe(true);
});
test('rejects underplating, incorrect bath temperature and overplating',()=>{
  const g=setup();
  g.game.action('plate'); // 9 μm: underplated
  g.game.action('time-up');g.game.action('temp-up');g.game.action('plate'); // 12 μm at the wrong temperature
  g.game.action('temp-down');g.game.action('i-up');g.game.action('plate'); // 16 μm: overplated
  expect(g.state.failures).toBe(3);expect(g.api.result.won).toBe(false);
});
test('current, time and temperature controls stay within safe bounds',()=>{
  const g=setup();for(let i=0;i<8;i++){g.game.action('i-up');g.game.action('time-down');g.game.action('temp-up');}
  expect(g.state.current).toBe(5);expect(g.state.duration).toBe(1);expect(g.state.temp).toBe(5);
});
test('restart resets recipe, controls, score, failures and timer',()=>{
  const g=setup();g.game.action('plate');g.game.update(10);g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.current).toBe(3);expect(g.state.duration).toBe(3);
  expect(g.state.temp).toBe(3);expect(g.state.score).toBe(0);expect(g.state.failures).toBe(0);
  expect(g.state.timer).toBe(105);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished plating shift',()=>{const g=setup();g.game.update(105);expect(g.api.result.won).toBe(false);});
test('unknown actions and rendering are safe',()=>{const g=setup();expect(()=>g.game.action('unknown')).not.toThrow();expect(()=>g.game.draw()).not.toThrow();});
test('compact Android touchscreen completes all three plating recipes',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Electroplating Lab');
  await page.getByRole('button',{name:'Play Pocket Electroplating Lab',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Electroplating Lab');
  const keys=[['CURRENT +','CURRENT −'],['TIME +','TIME −'],['TEMP +','TEMP −']];
  const current=[3,3,3];
  for(const target of targets){
    for(let i=0;i<3;i++){
      while(current[i]<target[i]){await page.getByRole('button',{name:keys[i][0],exact:true}).tap();current[i]++;}
      while(current[i]>target[i]){await page.getByRole('button',{name:keys[i][1],exact:true}).tap();current[i]--;}
    }
    await page.getByRole('button',{name:'PLATE PART',exact:true}).tap();
    if(target!==targets[2]){current[0]=3;current[1]=3;current[2]=3;}
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
