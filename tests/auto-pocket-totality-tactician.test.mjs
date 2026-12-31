import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-totality-tactician.js',import.meta.url),'utf8');
function boot(){
 let metadata,factory,result,buttons=[];
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,colors:{},art:Object.fromEntries(['base','R','O','T','L'].map(k=>[k,()=>{}])),
 controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
 finish(won,message){state.ended=true;result={won,message};}};
 const game=factory(api);game.init();
 return{metadata,state,game,buttons:()=>buttons,result:()=>result};
}
test('registers the five-stage mobile eclipse equipment game',()=>{
 const r=boot();r.game.draw();
 expect(r.metadata.slice(0,2)).toEqual(['Pocket Totality Tactician','strategy']);
 expect(r.buttons().map(x=>x[1])).toEqual(['filter-on','filter-off','confirm','restart']);
 expect(r.state.t).toBe(100);
});
test('safe filter sequence completes for 100 points',()=>{
 const r=boot();
 r.game.action('confirm'); // partial, filter on
 r.game.action('confirm'); // diamond ring, filter on
 r.game.action('filter-off');r.game.action('confirm'); // totality
 r.game.action('filter-on');r.game.action('confirm'); // ring returns
 r.game.action('confirm'); // partial
 expect(r.state.score).toBe(100);expect(r.result().won).toBe(true);
});
test('wrong filter decision adds a fault without advancing',()=>{
 const r=boot();r.game.action('filter-off');r.game.action('confirm');
 expect(r.state.faults).toBe(1);expect(r.state.phase).toBe(0);
});
test('three unsafe decisions end the run',()=>{
 const r=boot();
 for(let i=0;i<3;i++){r.game.action('filter-off');r.game.action('confirm');}
 expect(r.state.faults).toBe(3);expect(r.result().won).toBe(false);
});
test('restart clears score, phase, faults and timer',()=>{
 const r=boot();r.game.action('confirm');r.game.action('restart');
 expect(r.state.score).toBe(0);expect(r.state.phase).toBe(0);expect(r.state.faults).toBe(0);
 expect(r.state.t).toBe(100);expect(r.state.ended).toBe(false);
});
test('timeout ends an unfinished observation',()=>{
 const r=boot();r.game.update(101);expect(r.result().won).toBe(false);
});
