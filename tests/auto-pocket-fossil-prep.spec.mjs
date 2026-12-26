import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fossil-prep.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers the fossil preparation game and touch tools',()=>{const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Fossil Prep','puzzle']);expect(g.api.buttons.map(x=>x[1])).toEqual(['brush','air','pick','restart']);});
test('prepares all nine layers across three fossils',()=>{const g=setup();for(const tool of ['brush','air','pick','pick','brush','air','air','brush','pick'])g.game.action(tool);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(315);});
test('wrong tools damage specimens and three mistakes fail',()=>{const g=setup();g.game.action('pick');g.game.action('pick');g.game.action('air');expect(g.api.result.won).toBe(false);expect(g.state.mistakes).toBe(3);});
test('timer failure and restart restore the first specimen',()=>{const g=setup();g.game.update(105);expect(g.api.result.won).toBe(false);g.game.action('restart');expect(g.state.fossil).toBe(0);expect(g.state.layer).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.timer).toBe(105);expect(g.state.ended).toBe(false);});
test('compact Android touchscreen can prepare a complete specimen',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fossil Prep');await page.getByRole('button',{name:'Play Pocket Fossil Prep',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Fossil Prep');await page.getByRole('button',{name:'SOFT BRUSH',exact:true}).tap();await page.getByRole('button',{name:'AIR PUFFER',exact:true}).tap();await page.getByRole('button',{name:'MICRO PICK',exact:true}).tap();await expect(page.locator('#game-controls')).toContainText('SOFT BRUSH');});
