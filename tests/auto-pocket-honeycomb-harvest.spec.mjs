import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-honeycomb-harvest.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const routes=[[3,0,1,2],[5,2,1,0],[7,8,5,2],[1,0,3,6]];
test('Honeycomb Harvest completes four connected pollen trails',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Honeycomb Harvest');
 for(const route of routes)for(const cell of route)g.game.tap(82+(cell%3)*98+(Math.floor(cell/3)%2)*22,182+Math.floor(cell/3)*72);
 expect(g.api.result.won).toBe(true);expect(g.state.delivery).toBe(4);expect(g.state.score).toBe(100);
});
test('Honeycomb Harvest ends after three wrong-color picks',()=>{
 const g=start();g.game.tap(180,182);g.game.tap(180,182);g.game.tap(180,182);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Honeycomb Harvest can reset a trail with touch',()=>{
 const g=start();g.game.tap(104,254);expect(g.state.step).toBe(1);
 g.game.tap(300,82);expect(g.state.step).toBe(0);expect(g.state.harvested).toEqual([]);
});
test('Honeycomb Harvest responds to cell taps on compact Android',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Honeycomb Harvest');
 await page.getByRole('button',{name:'Play Pocket Honeycomb Harvest',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(86,82,34,34).data));
 const box=await canvas.boundingBox();
 await canvas.tap({position:{x:box.width*104/360,y:box.height*254/450}});
 await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(86,82,34,34).data));
 expect(after).not.toEqual(before);
});
