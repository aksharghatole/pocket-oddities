import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-breathkeeper.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
function breathe(g,count){g.game.down(180,317);for(let i=0;i<count;i++)g.game.update(0.05);g.game.up();}
test('Breathkeeper times three steady lantern releases',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Breathkeeper');
 for(const n of [16,23,19])breathe(g,n);
 expect(g.api.result.won).toBe(true);expect(g.state.lit).toBe(3);expect(g.state.score).toBe(75);
});
test('Breathkeeper ends after three underfilled releases',()=>{
 const g=start();for(let i=0;i<3;i++)breathe(g,2);
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Breathkeeper charges from a short Android tap',()=>{
 const g=start();g.game.tap(180,317);
 expect(g.state.pressure).toBeGreaterThan(0);expect(g.state.pumping).toBe(false);
});
test('Breathkeeper updates on a small-screen Android touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Breathkeeper');
 await page.getByRole('button',{name:'Play Pocket Breathkeeper',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(130,250,100,100).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*317/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(130,250,100,100).data));
 expect(after).not.toEqual(before);
});
