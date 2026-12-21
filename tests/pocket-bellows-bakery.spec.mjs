import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bellows-bakery.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;
 const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},T(){},L(){}},controls(v){api.buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return {metadata,state,api,game};
}
test('registers the bakery and exposes large touch actions',()=>{
 const r=setup();
 expect(r.metadata.slice(0,2)).toEqual(['Pocket Bellows Bakery','puzzle']);
 expect(r.api.buttons.map(x=>x[1])).toEqual(['pump','vent','bake','restart']);
 expect(()=>r.game.draw()).not.toThrow();
});
test('two pumps land the first recipe in both target bands and bake advances',()=>{
 const r=setup();r.game.action('pump');r.game.action('pump');r.game.action('bake');
 expect(r.state.order).toBe(1);expect(r.state.score).toBeGreaterThan(0);expect(r.state.ended).toBe(false);
});
test('venting safely lowers pressure and heat',()=>{
 const r=setup();r.state.pressure=70;r.state.heat=80;r.game.action('vent');
 expect(r.state.pressure).toBe(58);expect(r.state.heat).toBe(66);
});
test('three incorrect bakes end the batch as a loss',()=>{
 const r=setup();r.game.action('bake');r.game.action('bake');r.game.action('bake');
 expect(r.api.result.won).toBe(false);
});
test('restart restores the current order and timeout loses',()=>{
 const r=setup();r.game.action('pump');r.game.action('restart');expect(r.state.pressure).toBe(20);
 r.game.timeout();expect(r.api.result.won).toBe(false);
});
test('compact Android controls can complete a recipe',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bellows Bakery');
 await page.getByRole('button',{name:'Play Pocket Bellows Bakery',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Bellows Bakery');
 await page.getByRole('button',{name:/PUMP/i}).tap();
 await page.getByRole('button',{name:/PUMP/i}).tap();
 await page.getByRole('button',{name:/BAKE/i}).tap();
 await expect(page.locator('#score')).toHaveText('130');
});
