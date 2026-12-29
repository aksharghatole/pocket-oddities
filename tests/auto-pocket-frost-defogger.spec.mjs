import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-frost-defogger.js',import.meta.url),'utf8');
const solutions=[[0,2,4,8,3,7],[1,3,5,7,4],[0,2,6,8,4,1,7]];
function boot(){
 let metadata,factory,buttons=[],result=null;
 const state={score:0,ended:false,elapsed:0};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,api,metadata,buttons:()=>buttons,result:()=>result};
}
function pulse(g,cell){g.game.tap(90+(cell%3)*90,170+Math.floor(cell/3)*80);}
function solve(g){for(const list of solutions)for(const cell of list)pulse(g,cell);}
test('registers a thermal diffusion puzzle with undo and restart controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Frost Defogger');expect(g.metadata[1]).toBe('strategy');expect(g.buttons().map(x=>x[1])).toEqual(['undo','restart']);expect(g.state.t).toBe(100);});
test('clears all three windows and earns exactly 60 points',()=>{const g=boot();solve(g);expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);});
test('a heat pulse warms its selected pane and orthogonal neighbours only',()=>{const g=boot();pulse(g,4);expect(g.state.frost).toEqual([2,2,1,2,2,2,2,2,2]);});
test('undo restores the complete frost field and pulse budget',()=>{const g=boot();pulse(g,4);expect(g.state.movesLeft).toBe(5);g.game.action('undo');expect(g.state.movesLeft).toBe(6);expect(g.state.frost).toEqual([2,3,1,3,3,3,2,3,2]);});
test('three failed defogging attempts end the shift',()=>{const g=boot();for(let attempt=0;attempt<3;attempt++)for(let pulseCount=0;pulseCount<4;pulseCount++)pulse(g,4);expect(g.result().won).toBe(false);expect(g.state.misses).toBe(3);});
test('restart resets score, window, frost, pulse budget and timer',()=>{const g=boot();pulse(g,0);g.state.misses=2;g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.movesLeft).toBe(6);expect(g.state.t).toBe(100);expect(g.state.frost).toEqual([2,3,1,3,3,3,2,3,2]);});
test('timeout ends an unfinished defogging session',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen clears all three windows with real canvas taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Frost Defogger');
 await page.getByRole('button',{name:'Play Pocket Frost Defogger',exact:true}).tap();
 const canvas=page.locator('#arena'),box=await canvas.boundingBox();expect(box).not.toBeNull();
 for(const list of solutions)for(const cell of list){const x=90+(cell%3)*90,y=170+Math.floor(cell/3)*80;await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});}
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
