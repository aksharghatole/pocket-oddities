import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seed-vault-curator.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function tune(g,m,t,l){g.state.moisture=m;g.state.temp=t;g.state.light=l;g.game.action('test');}
test('registers one puzzle pack and accessible climate controls',()=>{const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Seed Vault Curator','puzzle']);expect(g.api.buttons.map(x=>x[1])).toEqual(['moisture-down','moisture-up','temp-down','temp-up','light-down','light-up','test','restart']);});
test('preserves all three collections for a perfect score',()=>{const g=setup();tune(g,3,2,1);expect(g.state.batch).toBe(1);tune(g,6,5,2);expect(g.state.batch).toBe(2);tune(g,4,1,4);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);});
test('rejects any unsafe climate reading',()=>{const g=setup();tune(g,3,2,2);expect(g.state.failures).toBe(1);expect(g.state.batch).toBe(0);expect(g.state.note).toContain('light');});
test('three unstable tests end the shift',()=>{const g=setup();tune(g,0,0,0);tune(g,0,0,0);tune(g,0,0,0);expect(g.api.result.won).toBe(false);expect(g.state.failures).toBe(3);});
test('climate controls stay within the instrument range',()=>{const g=setup();for(let i=0;i<12;i++)g.game.action('moisture-up');expect(g.state.moisture).toBe(8);for(let i=0;i<12;i++)g.game.action('temp-down');expect(g.state.temp).toBe(0);});
test('timeout and restart restore a fresh shift',()=>{const g=setup();g.game.update(100);expect(g.api.result.won).toBe(false);g.game.action('restart');expect(g.state.batch).toBe(0);expect(g.state.failures).toBe(0);expect(g.state.timer).toBe(100);expect(g.state.ended).toBe(false);});
test('compact Android touchscreen can adjust and test the chamber',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seed Vault Curator');await page.getByRole('button',{name:'Play Pocket Seed Vault Curator',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Seed Vault Curator');await page.getByRole('button',{name:'MOISTURE −',exact:true}).tap();await page.getByRole('button',{name:'TEMP +',exact:true}).tap();await page.getByRole('button',{name:'TEST CHAMBER',exact:true}).tap();await expect(page.locator('#game-controls')).toContainText('TEST CHAMBER');});
