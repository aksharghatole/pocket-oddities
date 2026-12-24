import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-acoustic-architect.js',import.meta.url),'utf8');
const rooms=[[0,3,5],[1,2,4],[0,2,5]];
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','S','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,buttons};
}
function solve(g){for(const room of rooms){for(const panel of room)g.game.action('panel-'+(panel+1));g.game.action('inspect');}}
test('registers one game with six placement controls, test and restart',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Acoustic Architect');
 expect(g.buttons.map(b=>b[1])).toEqual(['panel-1','panel-2','panel-3','panel-4','panel-5','panel-6','inspect','restart']);
});
test('treats all three rooms and earns a perfect score',()=>{
 const g=boot();solve(g);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('requires exactly three panels before inspection',()=>{
 const g=boot();g.game.action('panel-1');g.game.action('panel-4');g.game.action('inspect');
 expect(g.state.room).toBe(0);expect(g.state.misses).toBe(0);
});
test('limits the room to three selected panels',()=>{
 const g=boot();for(let i=1;i<=4;i++)g.game.action('panel-'+i);
 expect(g.state.selected).toHaveLength(3);
});
test('wrong treatment fails an inspection but allows another attempt',()=>{
 const g=boot();g.game.action('panel-1');g.game.action('panel-2');g.game.action('panel-3');g.game.action('inspect');
 expect(g.state.misses).toBe(1);expect(g.state.room).toBe(0);expect(g.state.score).toBe(0);
});
test('three failed inspections end the contract',()=>{
 const g=boot();for(let i=0;i<3;i++){g.game.action('panel-1');g.game.action('panel-2');g.game.action('panel-3');g.game.action('inspect');if(i<2)for(let n=1;n<=3;n++)g.game.action('panel-'+n);}
 expect(g.state.ended).toBe(true);expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('restarting clears placements, score, failures and timer',()=>{
 const g=boot();g.game.action('panel-1');g.game.action('panel-2');g.game.action('panel-3');g.game.action('inspect');
 g.game.action('restart');expect(g.state.room).toBe(0);expect(g.state.selected).toEqual([]);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished contract',()=>{const g=boot();g.game.update(101);expect(g.api.result.won).toBe(false);});
test('drawing works before and after successful completion',()=>{const g=boot();g.game.draw();solve(g);g.game.draw();expect(g.api.result.won).toBe(true);});
test('compact Android touchscreen completes all three room treatments',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Acoustic Architect');
 await page.getByRole('button',{name:'Play Pocket Acoustic Architect',exact:true}).tap();
 for(const room of rooms){
   for(const panel of room)await page.getByRole('button',{name:'PANEL '+(panel+1),exact:true}).tap();
   await page.getByRole('button',{name:'TEST ROOM',exact:true}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
