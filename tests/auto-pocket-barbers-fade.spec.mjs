import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL("../game-packs/auto-pocket-barbers-fade.js",import.meta.url),'utf8');
const profiles=[[0,1,2,3,4],[0,0,2,3,4],[0,2,3,4,4]];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function setProfile(g,target){for(let i=0;i<5;i++){g.game.action('zone-'+i);while(g.state.cut[i]>target[i])g.game.action('lower');while(g.state.cut[i]<target[i])g.game.action('raise');}}
test('registers the barber game with touch-friendly guard controls',()=>{const g=boot();expect(g.metadata[0]).toBe("Pocket Barber's Fade");expect(g.buttons.map(b=>b[1])).toEqual(['zone-0','zone-1','zone-2','zone-3','zone-4','lower','raise','check','restart']);expect(g.state.remaining).toBe(110);});
test('three requested fades can be cut perfectly',()=>{const g=boot();for(const p of profiles){setProfile(g,p);g.game.action('check');}expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.client).toBe(3);});
test('guard lengths stay between zero and four',()=>{const g=boot();g.game.action('zone-0');for(let i=0;i<9;i++)g.game.action('lower');expect(g.state.cut[0]).toBe(0);for(let i=0;i<9;i++)g.game.action('raise');expect(g.state.cut[0]).toBe(4);});
test('a hard shelf is rejected even when the cut is not complete',()=>{const g=boot();g.state.cut=[0,4,2,2,2];g.game.action('check');expect(g.state.misses).toBe(1);expect(g.state.client).toBe(0);});
test('three bad cuts end the shift',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('check');expect(g.outcome()?.won).toBe(false);expect(g.state.misses).toBe(3);});
test('restart resets client, guards, score, misses and timer',()=>{const g=boot();setProfile(g,profiles[0]);g.game.action('check');g.game.action('restart');expect(g.state.client).toBe(0);expect(g.state.cut).toEqual([2,2,2,2,2]);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(110);});
test('timeout ends an unfinished barber shift',()=>{const g=boot();g.game.update(111);expect(g.outcome()?.won).toBe(false);});
test('canvas taps select each of the five head zones',()=>{const g=boot();for(let i=0;i<5;i++){g.game.tap(52+i*64,300);expect(g.state.selected).toBe(i);}});
test('drawing is safe before and after the final client',()=>{const g=boot();g.game.draw();for(const p of profiles){setProfile(g,p);g.game.action('check');}g.game.draw();expect(g.outcome()?.won).toBe(true);});
test('compact Android touch controls complete all three fades',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill("Pocket Barber's Fade");await page.getByRole('button',{name:"Play Pocket Barber's Fade",exact:true}).tap();for(const p of profiles){for(let i=0;i<5;i++){await page.getByRole('button',{name:['NAPE','LOW','MID','HIGH','CROWN'][i],exact:true}).tap();for(let n=2;n>p[i];n--)await page.getByRole('button',{name:'LOWER GUARD',exact:true}).tap();for(let n=2;n<p[i];n++)await page.getByRole('button',{name:'RAISE GUARD',exact:true}).tap();}await page.getByRole('button',{name:'CHECK CUT',exact:true}).tap();}await expect(page.locator('#score')).toHaveText('60');});
