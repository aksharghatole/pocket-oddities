import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-contour-cartographer.js',import.meta.url),'utf8');
const paths=[[2,1,2,3,2],[1,2,3,2,1],[3,2,1,2,3]];
function boot(){let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},L(){},T(){},panel(){}},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};const game=factory(api);game.init();return{game,state,api,metadata};}
function solve(g){for(const path of paths)for(const row of path)g.game.action('row-'+row);}
test('Contour Cartographer registers six controls and completes all three maps',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Contour Cartographer');expect(g.api.buttons).toHaveLength(6);solve(g);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(300);expect(g.state.history).toHaveLength(15);});
test('three invalid elevations end the survey',()=>{const g=boot();g.game.action('row-0');g.game.action('row-4');g.game.action('row-0');expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);});
test('restart resets map, route, score, mistakes and timer',()=>{const g=boot();g.game.action('row-2');expect(g.state.score).toBe(20);g.game.action('restart');expect(g.state.map).toBe(0);expect(g.state.column).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(105);expect(g.state.ended).toBe(false);});
test('timeout ends the survey',()=>{const g=boot();g.game.timeout();expect(g.api.result.won).toBe(false);});
test('compact Android touchscreen can trace all three contours',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Contour Cartographer');await page.getByRole('button',{name:'Play Pocket Contour Cartographer',exact:true}).tap();for(const path of paths)for(const row of path){await page.getByRole('button',{name:['NORTH · ROW 1','ROW 2','ROW 3','ROW 4','SOUTH · ROW 5'][row],exact:true}).tap();}await expect(page.locator('#overlay-title')).toHaveText('You did it!');});
