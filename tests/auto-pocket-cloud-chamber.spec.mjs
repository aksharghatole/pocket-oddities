import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-cloud-chamber.js',import.meta.url),'utf8');
function setup(){
 let meta,factory;
 const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{meta,state,api,game};
}
test('registers particle identification with Android-sized controls',()=>{const g=setup();g.game.draw();expect(g.meta.slice(0,2)).toEqual(['Pocket Cloud Chamber','puzzle']);expect(g.api.buttons.map(x=>x[1])).toEqual(['alpha','beta','muon','restart']);expect(g.state.timer).toBe(75);});
test('three distinct particle trails complete the experiment',()=>{const g=setup();g.game.action('alpha');expect(g.state.sample).toBe(1);g.game.action('beta');expect(g.state.sample).toBe(2);g.game.action('muon');expect(g.state.sample).toBe(3);expect(g.state.score).toBe(150);expect(g.api.result.won).toBe(true);});
test('three incorrect readings end the experiment',()=>{const g=setup();g.game.action('muon');g.game.action('alpha');g.game.action('beta');expect(g.state.mistakes).toBe(3);expect(g.api.result.won).toBe(false);});
test('timeout and restart restore the first observation',()=>{const g=setup();g.game.update(75);expect(g.api.result.won).toBe(false);g.game.action('restart');expect(g.state.sample).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.timer).toBe(75);expect(g.state.ended).toBe(false);});
test('compact Android touchscreen completes all three readings and restarts',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cloud Chamber');await page.getByRole('button',{name:'Play Pocket Cloud Chamber',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Cloud Chamber');await page.getByRole('button',{name:'ALPHA PARTICLE',exact:true}).tap();await page.getByRole('button',{name:'BETA PARTICLE',exact:true}).tap();await page.getByRole('button',{name:'MUON TRACK',exact:true}).tap();await expect(page.locator('#overlay-title')).toHaveText('You did it!');await page.getByRole('button',{name:'Play again'}).tap();await expect(page.locator('#game-controls')).toContainText('ALPHA PARTICLE');});