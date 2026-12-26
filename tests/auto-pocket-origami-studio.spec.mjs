import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-origami-studio.js',import.meta.url),'utf8');
const sequences=[['left','down','right','up'],['down','left','up','right','down'],['right','up','left','down','right']];
function boot(){let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};const game=factory(api);game.init();return{game,state,api,metadata};}
function solve(g){for(const seq of sequences)for(const dir of seq)g.game.action(dir);}
test('Origami Studio folds all three models in recipe order',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Origami Studio');expect(g.api.buttons.map(b=>b[1])).toEqual(['left','up','right','down','restart']);solve(g);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(350);});
test('Origami Studio fails after three incorrect creases',()=>{const g=boot();g.game.action('right');g.game.action('up');g.game.action('down');expect(g.api.result.won).toBe(false);});
test('Origami Studio timeout ends the session',()=>{const g=boot();g.game.timeout();expect(g.api.result.won).toBe(false);});
test('Origami Studio restart resets model, folds and mistakes',()=>{const g=boot();g.game.action('left');g.game.action('right');g.game.action('restart');expect(g.state.model).toBe(0);expect(g.state.step).toBe(0);expect(g.state.misses).toBe(0);});
test('Origami Studio supports compact Android touchscreen folding',async({page})=>{await page.setViewportSize({width:360,height:740});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Origami Studio');await page.getByRole('button',{name:'Play Pocket Origami Studio',exact:true}).tap();for(const seq of sequences)for(const dir of seq)await page.getByRole('button',{name:dir.toUpperCase(),exact:true}).tap();await expect(page.locator('#overlay-title')).toHaveText('You did it!');});
