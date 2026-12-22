import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-paper-mill.js',import.meta.url),'utf8');
const orders=[{recycled:80,press:3,heat:1},{recycled:35,press:1,heat:3},{recycled:10,press:2,heat:2}];
function setup(){
 let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
function cycle(g,name,current,target){while(current!==target){g.game.action(name);current=current%3+1;}}
function complete(g,o){
 while(g.state.recycled<o.recycled)g.game.action('recycled-up');
 while(g.state.recycled>o.recycled)g.game.action('recycled-down');
 g.game.action('form');cycle(g,'press-cycle',g.state.pressSetting,o.press);g.game.action('press');
 cycle(g,'heat-cycle',g.state.heatSetting,o.heat);g.game.action('dry');
}
test('registers a paper-production strategy with large touch controls',()=>{
 const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Paper Mill','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['recycled-down','recycled-up','form','press-cycle','press','heat-cycle','dry','restart']);
 expect(g.state.remaining).toBe(115);
});
test('completes three different paper orders through pulp, press and drying',()=>{
 const g=setup();for(const o of orders)complete(g,o);
 expect(g.result.value?.won).toBe(true);expect(g.state.sheet).toBe(3);expect(g.state.score).toBe(225);
});
test('incorrect pulp blend can be corrected without skipping production',()=>{
 const g=setup();g.game.action('form');expect(g.state.misses).toBe(1);expect(g.state.stage).toBe('mix');
 while(g.state.recycled<80)g.game.action('recycled-up');g.game.action('form');
 expect(g.state.stage).toBe('press');
});
test('three production errors end the shift',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('form');
 expect(g.result.value?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('press and heat settings cycle and remain within three settings',()=>{
 const g=setup();for(let i=0;i<8;i++)g.game.action('press-cycle');
 expect(g.state.pressSetting).toBe(1);for(let i=0;i<8;i++)g.game.action('heat-cycle');
 expect(g.state.heatSetting).toBe(1);
});
test('restart restores the first order, controls and score',()=>{
 const g=setup();complete(g,orders[0]);g.game.action('restart');
 expect(g.state.sheet).toBe(0);expect(g.state.stage).toBe('mix');expect(g.state.recycled).toBe(50);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);
});
test('timer ends an unfinished mill shift',()=>{const g=setup();g.game.update(116);expect(g.result.value?.won).toBe(false);});
test('compact Android touchscreen adjusts pulp, forms and presses a sheet',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paper Mill');
 await page.getByRole('button',{name:'Play Pocket Paper Mill',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Paper Mill');
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FIBRE +',exact:true}).tap();
 await page.getByRole('button',{name:'FORM SHEET',exact:true}).tap();
 await page.getByRole('button',{name:'PRESS SET',exact:true}).tap();
 await page.getByRole('button',{name:'PRESS',exact:true}).tap();
 await expect(page.locator('#arena')).toBeVisible();
 await expect(page.locator('#game-title')).toHaveText('Pocket Paper Mill');
});
