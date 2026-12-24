import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bouldering-beta.js',import.meta.url),'utf8');
const routes=[[1,1,2,1,2],[2,0,1,2,0],[0,1,2,0,1]];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function climb(g){for(const route of routes)for(const lane of route)g.game.action(['left','center','right'][lane]);}
test('registers the bouldering game and thumb-sized controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Bouldering Beta');expect(g.buttons.map(b=>b[1])).toEqual(['left','center','right','chalk','restart']);expect(g.state.remaining).toBe(120);});
test('three complete routes top out with sixty points',()=>{const g=boot();climb(g);expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.route).toBe(3);});
test('a hold with the wrong grip type causes a fall',()=>{const g=boot();g.game.action('left');expect(g.state.falls).toBe(1);expect(g.state.step).toBe(0);});
test('a hold below the minimum strength is rejected',()=>{const g=boot();g.game.action('right');expect(g.state.falls).toBe(1);expect(g.state.step).toBe(0);});
test('three falls end the session',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('left');expect(g.outcome()?.won).toBe(false);expect(g.state.falls).toBe(3);});
test('chalk restores grip once per route only',()=>{const g=boot();g.state.stamina=5;g.game.action('chalk');expect(g.state.stamina).toBe(7);g.game.action('chalk');expect(g.state.stamina).toBe(7);});
test('restart resets route, grip, score, falls and timer',()=>{const g=boot();g.game.action('left');g.game.action('restart');expect(g.state.route).toBe(0);expect(g.state.step).toBe(0);expect(g.state.stamina).toBe(11);expect(g.state.falls).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(120);});
test('timeout ends an unfinished climb',()=>{const g=boot();g.game.update(121);expect(g.outcome()?.won).toBe(false);});
test('drawing remains safe before and after victory',()=>{const g=boot();g.game.draw();climb(g);g.game.draw();expect(g.outcome()?.won).toBe(true);});
test('compact Android touchscreen can climb all three routes',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bouldering Beta');await page.getByRole('button',{name:'Play Pocket Bouldering Beta',exact:true}).tap();for(const route of routes){for(const lane of route){await page.getByRole('button',{name:['LEFT HOLD','CENTER HOLD','RIGHT HOLD'][lane],exact:true}).tap();}}await expect(page.locator('#score')).toHaveText('60');});
