import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-plaque-patrol.js',import.meta.url),'utf8');
const orders=[[0,1,2,3,4,5],[5,4,3,2,1,0],[1,4,0,5,2,3]];
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,elapsed:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function clearZone(g,order){for(const tooth of order){g.game.action('tooth-'+tooth);g.game.action('tooth-'+tooth);}}
test('registers the three-zone brushing game and accessible tooth controls',()=>{const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Plaque Patrol','reflex']);expect(g.state.t).toBe(110);expect(g.api.buttons.map(x=>x[1])).toEqual(['tooth-0','tooth-1','tooth-2','tooth-3','tooth-4','tooth-5','restart']);});
test('clears all 18 teeth and earns exactly 60 points',()=>{const g=setup();for(const row of orders)clearZone(g,row);expect(g.state.zone).toBe(3);expect(g.state.score).toBe(60);expect(g.api.result.won).toBe(true);});
test('plaque count resets when the next mouth zone begins',()=>{const g=setup();clearZone(g,orders[0]);expect(g.state.zone).toBe(1);expect(g.state.plaque).toBe(2);});
test('each tooth needs two strokes before the route advances',()=>{const g=setup();g.game.action('tooth-0');expect(g.state.plaque).toBe(1);expect(g.state.toothStep).toBe(0);g.game.action('tooth-0');expect(g.state.plaque).toBe(2);expect(g.state.toothStep).toBe(1);});
test('brushing out of sequence adds gum strikes and three end the session',()=>{const g=setup();for(let i=0;i<3;i++)g.game.action('tooth-4');expect(g.state.gumStrikes).toBe(3);expect(g.api.result.won).toBe(false);});
test('restart resets zone, plaque, score, gum strikes and timer',()=>{const g=setup();g.game.action('tooth-0');g.game.update(9);g.game.action('restart');expect(g.state.zone).toBe(0);expect(g.state.plaque).toBe(2);expect(g.state.score).toBe(0);expect(g.state.gumStrikes).toBe(0);expect(g.state.timer).toBe(110);expect(g.state.ended).toBe(false);});
test('timeout ends an unfinished clinic shift',()=>{const g=setup();g.game.update(110);expect(g.api.result.won).toBe(false);});
test('draw and unknown actions are safe',()=>{const g=setup();expect(()=>g.game.action('unknown')).not.toThrow();expect(()=>g.game.draw()).not.toThrow();});
test('compact Android touchscreen completes the three brushing routes with real taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Plaque Patrol');
 await page.getByRole('button',{name:'Play Pocket Plaque Patrol',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Plaque Patrol');
 const names=['TOOTH 1','TOOTH 2','TOOTH 3','TOOTH 4','TOOTH 5','TOOTH 6'];
 for(const row of orders)for(const tooth of row){await page.getByRole('button',{name:names[tooth],exact:true}).tap();await page.getByRole('button',{name:names[tooth],exact:true}).tap();}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
