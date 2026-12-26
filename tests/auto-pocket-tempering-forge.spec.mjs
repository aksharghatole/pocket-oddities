import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-tempering-forge.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function setHeat(g,target){while(g.state.heat<target)g.game.action('heat');while(g.state.heat>target)g.game.action('cool');}
test('registers a forge with Android-friendly controls',()=>{const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Tempering Forge','strategy']);expect(g.api.buttons.map(x=>x[1])).toEqual(['heat','cool','quench','restart']);});
test('three correctly tempered blanks complete the shift',()=>{const g=setup();for(const target of [7,4,9]){setHeat(g,target);g.game.action('quench');}expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(300);});
test('three bad quenches spoil the run',()=>{const g=setup();g.game.action('quench');g.game.action('quench');g.game.action('quench');expect(g.api.result.won).toBe(false);expect(g.state.spoiled).toBe(3);});
test('temperature stays in range and restart restores the forge',()=>{const g=setup();for(let i=0;i<20;i++)g.game.action('heat');expect(g.state.heat).toBe(10);for(let i=0;i<20;i++)g.game.action('cool');expect(g.state.heat).toBe(0);g.game.action('restart');expect(g.state.heat).toBe(2);expect(g.state.blade).toBe(0);expect(g.state.timer).toBe(95);expect(g.state.ended).toBe(false);});
test('shift timeout ends an unfinished run',()=>{const g=setup();g.game.update(95);expect(g.api.result.won).toBe(false);});
test('compact Android touchscreen can heat, cool and quench',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tempering Forge');await page.getByRole('button',{name:'Play Pocket Tempering Forge',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Tempering Forge');await page.getByRole('button',{name:'HEAT +',exact:true}).tap();await page.getByRole('button',{name:'COOL −',exact:true}).tap();await page.getByRole('button',{name:'QUENCH',exact:true}).tap();await expect(page.locator('#game-controls')).toContainText('QUENCH');});
