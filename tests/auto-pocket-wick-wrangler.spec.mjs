import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-wick-wrangler.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const wins=[[0,2,1,3],[3,1,2,0],[2,0,3,1]];
test('Wick Wrangler rewards the shortest-to-tallest order in all three puzzles',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Wick Wrangler');
 for(const round of wins)for(const i of round)g.game.action('snuff-'+i);
 expect(g.api.result.won).toBe(true);expect(g.state.snuffedTotal).toBe(12);expect(g.state.score).toBe(144);
});
test('Wick Wrangler counts wrong taps and ends on the third miss',()=>{
 const g=start();
 for(let i=0;i<3;i++)g.game.tap(302,250);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);expect(g.state.snuffedTotal).toBe(0);
});
test('Wick Wrangler maps Android touch taps to each candle lane',()=>{
 const g=start();g.game.tap(58,250);
 expect(g.state.snuffed[0]).toBe(true);expect(g.state.snuffedTotal).toBe(1);
});
test('Wick Wrangler responds to a small-screen Android tap',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wick Wrangler');
 await page.getByRole('button',{name:'Play Pocket Wick Wrangler',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(35,130,48,190).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*58/360,y:box.height*250/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(35,130,48,190).data));
 expect(after).not.toEqual(before);
});
