import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lighthouse-keeper.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],result=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{metadata,game,state,buttons,result:()=>result};
}
function aim(g,target){while(g.state.bearing!==target){const clockwise=(target-g.state.bearing+360)%360;g.game.action(clockwise<=180?'right':'left');}}
test('registers lighthouse watch with touch-sized rotation, signal and restart controls',()=>{
 const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Lighthouse Keeper','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['left','right','signal','restart']);
 expect(g.state.timer).toBe(110);
});
test('guides all three vessels and awards exactly 60 points',()=>{
 const g=boot();for(const target of [60,180,300]){aim(g,target);g.game.action('signal');}
 expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('rejects a misaligned signal and counts three missed signals as failure',()=>{
 const g=boot();for(let i=0;i<3;i++)g.game.action('signal');
 expect(g.state.misses).toBe(3);expect(g.result()?.won).toBe(false);
});
test('bearing wraps around the compass in both directions',()=>{
 const g=boot();g.game.action('left');expect(g.state.bearing).toBe(345);
 for(let i=0;i<24;i++)g.game.action('right');expect(g.state.bearing).toBe(345);
});
test('ship signal window expires and timer ends the watch',()=>{
 const g=boot();g.game.update(24);expect(g.state.misses).toBe(1);
 g.game.update(86);expect(g.result()?.won).toBe(false);
});
test('restart restores bearing, score, timer, vessel and missed signals',()=>{
 const g=boot();aim(g,60);g.game.action('signal');g.game.action('restart');
 expect(g.state.round).toBe(0);expect(g.state.bearing).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.misses).toBe(0);expect(g.state.timer).toBe(110);
});
test('completed watch ignores further actions and preserves final score',()=>{
 const g=boot();for(const target of [60,180,300]){aim(g,target);g.game.action('signal');}
 g.game.action('left');expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('320px Android touchscreen guides all ships using actual taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lighthouse Keeper');
 await page.getByRole('button',{name:'Play Pocket Lighthouse Keeper',exact:true}).tap();
 const tap=async name=>page.getByRole('button',{name,exact:true}).tap();
 for(const [right,signal] of [[4,'SIGNAL SHIP'],[8,'SIGNAL SHIP'],[8,'SIGNAL SHIP']]){
   for(let i=0;i<right;i++)await tap('ROTATE +15° ↷');
   await tap(signal);
 }
 await expect(page.locator('#score')).toHaveText('60');
});
