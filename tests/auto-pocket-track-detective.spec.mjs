import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-track-detective.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Track Detective identifies paw, bird and hoof trails',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Track Detective');
 for(const i of [1,0,2])g.game.action('animal-'+i);
 expect(g.api.result.won).toBe(true);expect(g.state.solved).toBe(3);expect(g.state.score).toBe(54);
});
test('Track Detective counts wrong signs and ends after three misses',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.tap(78,275);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Track Detective accepts a touch on the matching sign',()=>{
 const g=start();g.game.tap(180,275);
 expect(g.state.scene).toBe(1);expect(g.state.solved).toBe(1);
});
test('Track Detective responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Track Detective');
 await page.getByRole('button',{name:'Play Pocket Track Detective',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(90,42,180,18).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*275/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(90,42,180,18).data));
 expect(after).not.toEqual(before);
});
