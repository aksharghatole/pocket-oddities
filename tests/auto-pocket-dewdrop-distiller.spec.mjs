import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-dewdrop-distiller.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const routes=[['fill-1','pour-1','empty-0','pour-1','fill-1','pour-1'],['fill-1','pour-1'],['fill-1','pour-1','empty-0','pour-1','fill-1','pour-1','empty-0','pour-1']];
test('Dewdrop Distiller solves three exact-volume puzzles',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Dewdrop Distiller');
 for(const route of routes)for(const action of route)g.game.action(action);
 expect(g.api.result.won).toBe(true);expect(g.state.round).toBe(3);expect(g.state.score).toBe(90);
});
test('Dewdrop Distiller resets a missed measure and ends after three failures',()=>{
 const g=start();
 for(let failure=0;failure<3;failure++){for(let i=0;i<5;i++){g.game.action('fill-1');g.game.action('empty-1');}}
 expect(g.api.result.won).toBe(false);expect(g.state.failures).toBe(3);
});
test('Dewdrop Distiller routes touch taps to its six jar operations',()=>{
 const g=start();g.game.tap(180,366);
 expect(g.state.volumes).toEqual([0,5]);expect(g.state.moves).toBe(1);
});
test('Dewdrop Distiller responds to jar controls on compact Android',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Dewdrop Distiller');
 await page.getByRole('button',{name:'Play Pocket Dewdrop Distiller',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(185,170,105,120).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*366/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(185,170,105,120).data));
 expect(after).not.toEqual(before);
});
