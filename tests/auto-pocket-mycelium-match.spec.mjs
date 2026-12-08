import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-mycelium-match.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Mycelium Match files three underside patterns correctly',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Mycelium Match');
 for(const i of [1,0,2])g.game.action('specimen-'+i);
 expect(g.api.result.won).toBe(true);expect(g.state.matches).toBe(3);expect(g.state.score).toBe(60);
});
test('Mycelium Match retries a wrong specimen then stops after three misses',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.tap(280,270);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Mycelium Match maps touch to the center specimen',()=>{
 const g=start();g.game.tap(180,270);
 expect(g.state.round).toBe(1);expect(g.state.matches).toBe(1);
});
test('Mycelium Match responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mycelium Match');
 await page.getByRole('button',{name:'Play Pocket Mycelium Match',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(130,235,100,70).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*270/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(130,235,100,70).data));
 expect(after).not.toEqual(before);
});
