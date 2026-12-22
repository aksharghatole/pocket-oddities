import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-airfoil-lab.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function tune(g,angle,air){while(g.state.angle<angle)g.game.action('angle-up');while(g.state.angle>angle)g.game.action('angle-down');while(g.state.air<air)g.game.action('air-up');while(g.state.air>air)g.game.action('air-down');g.game.action('test');}
test('registers the airfoil lab and touch controls',()=>{const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Airfoil Lab','strategy']);expect(g.api.buttons.map(x=>x[1])).toEqual(['angle-down','angle-up','air-down','air-up','test','restart']);});
test('three calibrated wings earn certification',()=>{const g=setup();tune(g,3,8);expect(g.state.wing).toBe(1);tune(g,4,8);expect(g.state.wing).toBe(2);tune(g,5,4);expect(g.api.result.won).toBe(true);expect(g.state.score).toBeGreaterThan(200);});
test('stall and inaccurate lift count as failed runs',()=>{const g=setup();tune(g,7,8);tune(g,3,2);tune(g,3,2);expect(g.api.result.won).toBe(false);});
test('timer and restart work',()=>{const g=setup();g.game.update(100);expect(g.api.result.won).toBe(false);g.game.action('restart');expect(g.state.wing).toBe(0);expect(g.state.failures).toBe(0);expect(g.state.timer).toBe(100);expect(g.state.ended).toBe(false);});
test('compact Android touchscreen can tune and test a wing',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Airfoil Lab');await page.getByRole('button',{name:'Play Pocket Airfoil Lab',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Airfoil Lab');await page.getByRole('button',{name:'ANGLE +',exact:true}).tap();await page.getByRole('button',{name:'AIR −',exact:true}).tap();await page.getByRole('button',{name:'TEST WING',exact:true}).tap();await expect(page.locator('#game-controls')).toContainText('TEST WING');});
