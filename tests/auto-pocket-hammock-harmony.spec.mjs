import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-hammock-harmony.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Hammock Harmony balances the six-person troupe',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Hammock Harmony');
 for(const [x,y] of [[60,355],[60,405],[300,355],[60,405],[60,355],[60,405]])g.game.tap(x,y);
 expect(g.api.result.won).toBe(true);expect(g.state.torque).toBe(0);expect(g.state.score).toBe(60);
});
test('Hammock Harmony ends after three dangerous swings',()=>{
 const g=start();g.state.torque=7;
 for(let i=0;i<3;i++)g.game.tap(300,405);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Hammock Harmony uses the touch zones to place performers',()=>{
 const g=start();g.game.tap(60,355);
 expect(g.state.hung).toHaveLength(1);expect(g.state.torque).toBe(-1);
});
test('Hammock Harmony responds to small-screen Android taps',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hammock Harmony');
 await page.getByRole('button',{name:'Play Pocket Hammock Harmony',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(50,88,260,55).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*60/360,y:box.height*355/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(50,88,260,55).data));
 expect(after).not.toEqual(before);
});
