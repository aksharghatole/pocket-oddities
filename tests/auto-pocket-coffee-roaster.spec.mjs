import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-coffee-roaster.js',import.meta.url),'utf8');
const orders=[{heat:2,air:4,time:2.5},{heat:3,air:3,time:3},{heat:4,air:2,time:3.5}];
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},out={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','T','O'].map(k=>[k,()=>{}])),colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#aaa'},controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;out.value={won,message};}};
 const game=factory(api);game.init();return{metadata,state,out,game,buttons};
}
function tick(g,seconds){for(let t=0;t<seconds;t+=.25)g.game.update(Math.min(.25,seconds-t));}
function setProfile(g,o){
 while(g.state.heat>o.heat)g.game.action('heat-down');
 while(g.state.heat<o.heat)g.game.action('heat-up');
 while(g.state.air>o.air)g.game.action('air-down');
 while(g.state.air<o.air)g.game.action('air-up');
}
test('registers a strategy game with six touch controls',()=>{
 const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Coffee Roaster','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['heat-down','heat-up','air-down','air-up','roast','restart']);
 expect(g.state.remaining).toBe(100);
});
test('rejects a mismatched roast profile without starting the drum',()=>{
 const g=setup();g.game.action('roast');expect(g.state.active).toBe(false);expect(g.state.rejects).toBe(1);
});
test('completes all three roast profiles for 60 points',()=>{
 const g=setup();for(const o of orders){setProfile(g,o);g.game.action('roast');tick(g,o.time+.1);}
 expect(g.out.value?.won).toBe(true);expect(g.state.roastCount).toBe(3);expect(g.state.score).toBe(60);
});
test('three mismatched profiles end the shift',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('roast');
 expect(g.out.value?.won).toBe(false);expect(g.state.rejects).toBe(3);
});
test('heat and airflow controls respect their bounds',()=>{
 const g=setup();for(let i=0;i<8;i++){g.game.action('heat-down');g.game.action('air-down');}
 expect(g.state.heat).toBe(1);expect(g.state.air).toBe(1);
 for(let i=0;i<8;i++){g.game.action('heat-up');g.game.action('air-up');}
 expect(g.state.heat).toBe(5);expect(g.state.air).toBe(5);
});
test('profile controls lock while a batch is roasting',()=>{
 const g=setup();setProfile(g,orders[0]);g.game.action('roast');g.game.action('heat-up');
 expect(g.state.heat).toBe(2);expect(g.state.active).toBe(true);
});
test('restart resets batches, settings, score and timer',()=>{
 const g=setup();setProfile(g,orders[0]);g.game.action('roast');tick(g,3);
 g.game.action('restart');expect(g.state.order).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.heat).toBe(3);expect(g.state.air).toBe(3);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished roasting shift',()=>{
 const g=setup();tick(g,101);expect(g.out.value?.won).toBe(false);
});
test('Android-sized touchscreen completes all three batches',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Coffee Roaster');
 await page.getByRole('button',{name:'Play Pocket Coffee Roaster',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Coffee Roaster');
 const profiles=[
  {down:1,up:0,airUp:1,airDown:0,wait:2700},
  {down:0,up:1,airUp:0,airDown:1,wait:3200},
  {down:0,up:1,airUp:0,airDown:1,wait:3700}
 ];
 for(let i=0;i<profiles.length;i++){
  const p=profiles[i];
  for(let n=0;n<p.down;n++)await page.getByRole('button',{name:'HEAT −',exact:true}).tap();
  for(let n=0;n<p.up;n++)await page.getByRole('button',{name:'HEAT +',exact:true}).tap();
  for(let n=0;n<p.airUp;n++)await page.getByRole('button',{name:'AIR +',exact:true}).tap();
  for(let n=0;n<p.airDown;n++)await page.getByRole('button',{name:'AIR −',exact:true}).tap();
  await page.getByRole('button',{name:'START ROAST',exact:true}).tap();
  await page.waitForTimeout(p.wait);
 }
 await expect(page.locator('#game-title')).toHaveText('Pocket Coffee Roaster');
});
