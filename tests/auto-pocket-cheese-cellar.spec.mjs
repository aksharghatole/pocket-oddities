import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-cheese-cellar.js',import.meta.url),'utf8');
const cheeses=[{temp:12,humidity:88},{temp:11,humidity:82},{temp:10,humidity:92}];
function setup(){
 let meta,factory;
 const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
function tune(g,c){
 while(g.state.temp<c.temp)g.game.action('temp-up');
 while(g.state.temp>c.temp)g.game.action('temp-down');
 while(g.state.humidity<c.humidity)g.game.action('humidity-up');
 while(g.state.humidity>c.humidity)g.game.action('humidity-down');
}
test('registers a climate-management game with touch-sized controls',()=>{
 const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Cheese Cellar','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['temp-down','temp-up','humidity-down','humidity-up','turn','age','restart']);
 expect(g.state.remaining).toBe(120);
});
test('three cheeses mature across nine correctly conditioned and turned days',()=>{
 const g=setup();
 for(const c of cheeses){tune(g,c);for(let day=0;day<3;day++){g.game.action('turn');g.game.action('age');}}
 expect(g.result.value?.won).toBe(true);expect(g.state.cheese).toBe(3);expect(g.state.score).toBe(225);
});
test('three spoiled cellar days end the batch',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('age');
 expect(g.result.value?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('climate adjustments are bounded and restart restores the first wheel',()=>{
 const g=setup();for(let i=0;i<30;i++)g.game.action('temp-up');for(let i=0;i<30;i++)g.game.action('humidity-down');
 expect(g.state.temp).toBe(18);expect(g.state.humidity).toBe(60);
 g.game.action('restart');expect(g.state.cheese).toBe(0);expect(g.state.day).toBe(1);expect(g.state.temp).toBe(10);expect(g.state.humidity).toBe(76);expect(g.state.misses).toBe(0);
});
test('timer ends an unfinished cellar shift',()=>{const g=setup();g.game.update(121);expect(g.result.value?.won).toBe(false);});
test('compact Android touchscreen adjusts climate, turns a wheel and ages a day',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cheese Cellar');
 await page.getByRole('button',{name:'Play Pocket Cheese Cellar',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Cheese Cellar');
 await page.getByRole('button',{name:'TEMP +',exact:true}).tap();
 await page.getByRole('button',{name:'TEMP +',exact:true}).tap();
 for(let i=0;i<6;i++)await page.getByRole('button',{name:'HUMIDITY +',exact:true}).tap();
 await page.getByRole('button',{name:'TURN WHEEL',exact:true}).tap();
 await page.getByRole('button',{name:'AGE ONE DAY',exact:true}).tap();
 await expect(page.locator('#arena')).toBeVisible();
 await expect(page.locator('#game-title')).toHaveText('Pocket Cheese Cellar');
});

test('a day without turning the wheel lowers maturity quality',()=>{
 const g=setup();tune(g,cheeses[0]);g.game.action('age');
 expect(g.state.misses).toBe(1);expect(g.state.quality).toBe(0);expect(g.state.day).toBe(2);
});
