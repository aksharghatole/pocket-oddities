import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-geyser-forecaster.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false},api={state,art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers three fictional pressure-forecasting stations with touch controls',()=>{const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Geyser Forecaster','puzzle']);expect(g.api.buttons.map(x=>x[1])).toContain('answer-4');expect(g.state.t).toBe(105);});
test('correct pressure forecasts complete all stations for 60 points',()=>{const g=setup();g.game.action('answer-4');g.game.action('answer-4');g.game.action('answer-6');expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);});
test('incorrect forecasts count without advancing the station',()=>{const g=setup();g.game.action('answer-3');expect(g.state.round).toBe(0);expect(g.state.misses).toBe(1);});
test('three incorrect forecasts end the watch',()=>{const g=setup();for(let i=0;i<3;i++)g.game.action('answer-8');expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);});
test('restart restores the first station and timeout ends the watch',()=>{const g=setup();g.game.action('answer-4');g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);g.game.timeout();expect(g.api.result.won).toBe(false);});
test('320px Android touchscreen can complete all three forecasts with real taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Geyser Forecaster');
 await page.getByRole('button',{name:'Play Pocket Geyser Forecaster',exact:true}).tap();
 await page.getByRole('button',{name:/4 MIN/}).tap();
 await page.getByRole('button',{name:/4 MIN/}).tap();
 await page.getByRole('button',{name:/6 MIN/}).tap();
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#game-title')).toHaveText('Pocket Geyser Forecaster');
});