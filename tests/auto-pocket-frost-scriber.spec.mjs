import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-frost-scriber.js',import.meta.url),'utf8');
const paths=[[2,7,8,13,18,17,22],[2,7,12,11,16,21,22],[20,15,10,11,6,7,2]];
function boot(){
 let metadata,factory,buttons=[],result=null;
 const state={score:0,ended:false,elapsed:0};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,api,metadata,buttons:()=>buttons,result:()=>result};
}
function trace(g,path){for(const cell of path){g.game.tap(60+(cell%5)*60,160+Math.floor(cell/5)*48);}}
test('registers one frost-tracing puzzle with undo and restart controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Frost Scriber');expect(g.metadata[1]).toBe('puzzle');expect(g.buttons().map(x=>x[1])).toEqual(['undo','restart']);expect(g.state.t).toBe(100);});
test('traces all three patterns and earns exactly 60 points',()=>{const g=boot();for(const path of paths)trace(g,path);expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);});
test('rejects a wrong starting crystal and resets the partial trace',()=>{const g=boot();g.game.tap(60,160);expect(g.state.misses).toBe(1);expect(g.state.trace).toHaveLength(0);g.game.tap(180,160);expect(g.state.trace).toEqual([2]);});
test('undo removes only the latest crystal',()=>{const g=boot();trace(g,[2,7]);g.game.action('undo');expect(g.state.trace).toEqual([2]);});
test('three broken traces end the session',()=>{const g=boot();for(let i=0;i<3;i++)g.game.tap(60,160);expect(g.result().won).toBe(false);expect(g.state.misses).toBe(3);});
test('restart resets progress, score, misses and timer',()=>{const g=boot();trace(g,[2,7,8]);g.state.misses=2;g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.trace).toEqual([]);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.t).toBe(100);});
test('timeout ends an unfinished frost session',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen traces every crystal with actual taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Frost Scriber');
 await page.getByRole('button',{name:'Play Pocket Frost Scriber',exact:true}).tap();
 const canvas=page.locator('#arena'),box=await canvas.boundingBox();expect(box).not.toBeNull();
 for(const path of paths)for(const cell of path){const x=60+(cell%5)*60,y=160+Math.floor(cell/5)*48;await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});}
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
