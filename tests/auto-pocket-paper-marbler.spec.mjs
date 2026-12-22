import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-paper-marbler.js',import.meta.url),'utf8');
const patterns=[[[0,0],[4,1],[2,2],[5,0]],[[3,1],[0,2],[5,3],[2,1]],[[1,3],[4,0],[0,2],[3,1]]];
function boot(){let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},S(){},T(){}},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};const game=factory(api);game.init();return{game,state,api,metadata};}
function place(g,cell,color){g.game.action('ink-'+color);g.game.action('cell-'+cell);}
test('Paper Marbler recreates all three four-drop patterns',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Paper Marbler');for(const p of patterns)for(const [cell,color] of p)place(g,cell,color);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(240);});
test('Paper Marbler fails after three misplaced drops',()=>{const g=boot();place(g,1,0);place(g,2,1);place(g,3,2);expect(g.api.result.won).toBe(false);});
test('Paper Marbler timeout ends the session',()=>{const g=boot();g.game.timeout();expect(g.api.result.won).toBe(false);});
test('Paper Marbler restart clears patterns and mistakes',()=>{const g=boot();place(g,0,0);g.game.action('restart');expect(g.state.sheet).toBe(0);expect(g.state.step).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.ended).toBe(false);});
test('Paper Marbler exposes large touch controls for all ink and cell choices',async({page})=>{await page.setViewportSize({width:360,height:740});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paper Marbler');await page.getByRole('button',{name:'Play Pocket Paper Marbler',exact:true}).tap();for(const p of patterns)for(const [cell,color] of p){await page.getByRole('button',{name:['AZURE','CORAL','GOLD','VIOLET'][color],exact:true}).tap();await page.getByRole('button',{name:'CELL '+(cell+1),exact:true}).tap();}await expect(page.locator('#overlay-title')).toHaveText('You did it!');});
