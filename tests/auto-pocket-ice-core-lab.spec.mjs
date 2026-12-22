import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ice-core-lab.js',import.meta.url),'utf8');
const cores=[[[2,2],[3,2],[2,3]],[[3,3],[4,2],[3,2]],[[2,4],[3,3],[4,3]]];
function setup(){
 let meta,factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){meta=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false},api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{meta,state,api,game};
}
function setDial(g,key,target){while(g.state[key]<target)g.game.action(key==='rpm'?'rpm-up':'feed-up');while(g.state[key]>target)g.game.action(key==='rpm'?'rpm-down':'feed-down');}
test('registers an ice-core strategy game with large touch controls',()=>{const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Ice Core Lab','strategy']);expect(g.api.buttons.map(x=>x[1])).toEqual(['rpm-down','rpm-up','feed-down','feed-up','drill','restart']);expect(g.state.remaining).toBe(110);});
test('recovers all nine layers across three cores',()=>{const g=setup();for(const core of cores)for(const [rpm,feed] of core){setDial(g,'rpm',rpm);setDial(g,'feed',feed);g.game.action('drill');}expect(g.api.result.won).toBe(true);expect(g.state.samples).toBe(9);expect(g.state.score).toBe(270);});
test('three cracked samples end the expedition',()=>{const g=setup();g.game.action('rpm-down');for(let i=0;i<3;i++)g.game.action('feed-up');for(let i=0;i<3;i++)g.game.action('drill');expect(g.state.cracks).toBe(3);expect(g.api.result.won).toBe(false);});
test('drill feedback identifies which dial needs correction',()=>{const g=setup();g.game.action('rpm-up');g.game.action('drill');expect(g.state.cracks).toBe(0);expect(g.state.samples).toBe(1);g.game.action('feed-up');g.game.action('feed-up');g.game.action('drill');expect(g.state.cracks).toBe(1);expect(g.state.note).toMatch(/feed/i);});
test('dial bounds, restart and timeout are enforced',()=>{const g=setup();for(let i=0;i<20;i++){g.game.action('rpm-down');g.game.action('feed-up');}expect(g.state.rpm).toBe(1);expect(g.state.feed).toBe(5);g.game.action('restart');expect(g.state.core).toBe(0);expect(g.state.layer).toBe(0);expect(g.state.rpm).toBe(2);expect(g.state.feed).toBe(2);expect(g.state.cracks).toBe(0);g.game.update(111);expect(g.api.result.won).toBe(false);});
test('compact Android touchscreen tunes and drills a complete first layer',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ice Core Lab');
 await page.getByRole('button',{name:'Play Pocket Ice Core Lab',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Ice Core Lab');
 await page.getByRole('button',{name:'FEED +',exact:true}).tap();
 await page.getByRole('button',{name:'DRILL LAYER',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('30');
 await expect(page.locator('#game-title')).toHaveText('Pocket Ice Core Lab');
 await page.getByRole('button',{name:'RESTART',exact:true}).tap();
 await expect(page.locator('#game-controls')).toContainText('DRILL LAYER');
});