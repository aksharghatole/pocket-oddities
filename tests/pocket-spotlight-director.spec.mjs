import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-spotlight-director.js',import.meta.url),'utf8');
function boot(){let factory,metadata,result;vm.runInNewContext(src,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});const state={score:0,ended:false};const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};}
function solve(g){for(const [pan,intensity,gel] of [[1,3,0],[3,4,2],[4,2,1]]){while(g.state.pan>pan)g.game.action('pan-left');while(g.state.pan<pan)g.game.action('pan-right');while(g.state.intensity>intensity)g.game.action('dim');while(g.state.intensity<intensity)g.game.action('bright');while(g.state.gel!==gel)g.game.action('gel');g.game.action('fire');}}
test('registers a three-cue lighting desk with touch-friendly controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Spotlight Director');expect(g.api.buttons).toHaveLength(7);expect(g.state.cue).toBe(0);});
test('three exact lighting cues bring the show to a clean finish',()=>{const g=boot();solve(g);expect(g.result().won).toBe(true);expect(g.state.lit).toBe(3);expect(g.state.score).toBe(120);});
test('wrong pan, intensity or gel counts as a missed cue',()=>{const g=boot();g.game.action('fire');g.game.action('gel');g.game.action('fire');g.game.action('pan-right');g.game.action('fire');expect(g.result().won).toBe(false);expect(g.state.misses).toBe(3);});
test('pan and intensity stay inside their physical ranges',()=>{const g=boot();for(let i=0;i<9;i++)g.game.action('pan-left');expect(g.state.pan).toBe(0);for(let i=0;i<9;i++)g.game.action('pan-right');expect(g.state.pan).toBe(4);for(let i=0;i<9;i++)g.game.action('dim');expect(g.state.intensity).toBe(1);for(let i=0;i<9;i++)g.game.action('bright');expect(g.state.intensity).toBe(5);});
test('timeout and restart restore a fresh lighting cue',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.cue).toBe(0);expect(g.state.remaining).toBe(100);});
test('compact Android touchscreen completes all lighting cues through accessible controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Spotlight Director');
 await page.getByRole('button',{name:'Play Pocket Spotlight Director',exact:true}).click();
 await page.getByRole('button',{name:'PAN ◀'}).click();await page.getByRole('button',{name:'FIRE CUE'}).click();
 await page.getByRole('button',{name:'PAN ▶'}).click();await page.getByRole('button',{name:'BRIGHT'}).click();await page.getByRole('button',{name:'CHANGE GEL'}).click();await page.getByRole('button',{name:'CHANGE GEL'}).click();await page.getByRole('button',{name:'FIRE CUE'}).click();
 await page.getByRole('button',{name:'PAN ▶'}).click();await page.getByRole('button',{name:'PAN ▶'}).click();await page.getByRole('button',{name:'DIM'}).click();await page.getByRole('button',{name:'CHANGE GEL'}).click();await page.getByRole('button',{name:'FIRE CUE'}).click();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');await expect(page.locator('#score')).toHaveText('120');
});
