import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-ripple-reader.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Ripple Reader identifies each called pool',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Ripple Reader');
 for(const i of [1,2,1])g.game.action('pool-'+i);
 expect(g.api.result.won).toBe(true);expect(g.state.solved).toBe(3);expect(g.state.score).toBe(60);
});
test('Ripple Reader allows retry but ends after three misses',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.tap(76,270);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Ripple Reader maps canvas taps to pool choices',()=>{
 const g=start();g.game.tap(180,270);
 expect(g.state.scene).toBe(1);expect(g.state.solved).toBe(1);
});
test('Ripple Reader receives Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ripple Reader');
 await page.getByRole('button',{name:'Play Pocket Ripple Reader',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(120,220,120,120).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*270/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(120,220,120,120).data));
 expect(after).not.toEqual(before);
});
