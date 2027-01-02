import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-solar-oven-chef.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,buttons=[],outcome=null;
 const state={score:0,ended:false,elapsed:0};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v??[];},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();
 return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function bake(g,turns,ventDelta){for(let i=0;i<turns;i++)g.game.action('right');for(let i=0;i<Math.abs(ventDelta);i++)g.game.action(ventDelta>0?'vent-up':'vent-down');g.game.action('bake');}
test('registers the solar oven with six accessible thumb controls',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Solar Oven Chef');expect(g.buttons()).toHaveLength(6);expect(g.state.remaining).toBe(90);});
test('serves all three recipes for exactly 60 points',()=>{const g=boot();bake(g,2,1);expect(g.state.order).toBe(1);expect(g.state.score).toBe(20);bake(g,5,-1);expect(g.state.order).toBe(2);expect(g.state.score).toBe(40);bake(g,7,0);expect(g.outcome().won).toBe(true);expect(g.state.score).toBe(60);});
test('incorrect angle and vent settings do not advance the order',()=>{const g=boot();g.game.action('bake');expect(g.state.order).toBe(0);expect(g.state.misses).toBe(1);expect(g.state.score).toBe(0);});
test('three failed bakes end the kitchen shift',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('bake');expect(g.outcome().won).toBe(false);expect(g.state.misses).toBe(3);});
test('reflector wraps and vent stays within its three settings',()=>{const g=boot();g.game.action('left');expect(g.state.angle).toBe(7);for(let i=0;i<5;i++)g.game.action('vent-up');expect(g.state.vent).toBe(2);for(let i=0;i<5;i++)g.game.action('vent-down');expect(g.state.vent).toBe(0);});
test('timeout and restart return to the first recipe',()=>{const g=boot();g.game.timeout();expect(g.outcome().won).toBe(false);g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.score).toBe(0);expect(g.state.order).toBe(0);expect(g.state.vent).toBe(1);});
test('320px Android touchscreen can serve all three recipes using actual taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Solar Oven Chef');
 await page.getByRole('button',{name:'Play Pocket Solar Oven Chef',exact:true}).tap();
 const right=page.getByRole('button',{name:'REFLECTOR RIGHT'}),left=page.getByRole('button',{name:'REFLECTOR LEFT'}),up=page.getByRole('button',{name:'VENT +'}),down=page.getByRole('button',{name:'VENT −'}),bake=page.getByRole('button',{name:'BAKE ORDER'});
 await right.tap();await right.tap();await up.tap();await bake.tap();
 for(let i=0;i<5;i++)await right.tap();await down.tap();await bake.tap();
 for(let i=0;i<7;i++)await right.tap();await bake.tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});