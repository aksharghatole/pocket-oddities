import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-solar-sailor.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,buttons=[],outcome=null;
 const state={score:0,ended:false,elapsed:0};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v??[];},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();
 return{game,state,api,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function winLeg(g,turns,trimUps){for(let i=0;i<turns;i++)g.game.action('right');for(let i=0;i<trimUps;i++)g.game.action('trim-up');g.game.action('capture');}
test('registers an eight-heading solar sail with thumb-sized controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Solar Sailor');expect(g.buttons()).toHaveLength(6);expect(g.state.remaining).toBe(75);});
test('three solar legs require wind-relative bearing and requested sail area',()=>{const g=boot();winLeg(g,2,1);expect(g.state.leg).toBe(1);expect(g.state.score).toBe(25);expect(g.state.angle).toBe(0);expect(g.state.trim).toBe(1);for(let i=0;i<2;i++)g.game.action('left');for(let i=0;i<2;i++)g.game.action('trim-up');g.game.action('capture');expect(g.state.leg).toBe(2);g.game.action('right');g.game.action('trim-down');g.game.action('capture');expect(g.outcome().won).toBe(true);expect(g.state.score).toBe(75);});
test('wrong bearing or trim consumes a capture and three misses end the voyage',()=>{const g=boot();g.game.action('capture');g.game.action('capture');g.game.action('capture');expect(g.outcome().won).toBe(false);expect(g.state.misses).toBe(3);});
test('heading wraps and sail area remains between one and three',()=>{const g=boot();g.game.action('left');expect(g.state.angle).toBe(7);for(let i=0;i<5;i++)g.game.action('trim-up');expect(g.state.trim).toBe(3);for(let i=0;i<5;i++)g.game.action('trim-down');expect(g.state.trim).toBe(1);});
test('timeout and restart restore a fresh first leg',()=>{const g=boot();g.game.timeout();expect(g.outcome().won).toBe(false);g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.score).toBe(0);expect(g.state.leg).toBe(0);expect(g.state.angle).toBe(0);});
test('compact Android touchscreen completes all legs using visible controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Solar Sailor');
 await page.getByRole('button',{name:'Play Pocket Solar Sailor',exact:true}).tap();
 const right=page.getByRole('button',{name:'TURN RIGHT'}),left=page.getByRole('button',{name:'TURN LEFT'}),up=page.getByRole('button',{name:'TRIM +'}),down=page.getByRole('button',{name:'TRIM −'}),capture=page.getByRole('button',{name:'CAPTURE SUNLIGHT'});
 await right.tap();await right.tap();await up.tap();await capture.tap();
 await left.tap();await left.tap();await up.tap();await up.tap();await capture.tap();
 await right.tap();await down.tap();await capture.tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('75');
});