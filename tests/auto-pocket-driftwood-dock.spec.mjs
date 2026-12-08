import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-driftwood-dock.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Driftwood Dock catches logs, scores them, and wins at four',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Driftwood Dock');
 for(let i=0;i<4;i++){const item=g.state.items.find(x=>x.wood&&!x.done);g.game.move(item.x,300);item.y=373;g.game.update(.02);}
 expect(g.api.result.won).toBe(true);expect(g.state.caught).toBe(4);expect(g.state.score).toBe(60);
});
test('Driftwood Dock loses after three logs escape',()=>{
 const g=start();
 for(let i=0;i<3;i++){const item=g.state.items.find(x=>x.wood&&!x.done);g.state.dockX=318;item.x=42;item.y=373;g.game.update(.02);}
 expect(g.api.result.won).toBe(false);expect(g.state.missed).toBe(3);
});
test('Driftwood Dock lets a touch steer the dock',()=>{
 const g=start();g.game.tap(275,300);expect(g.state.dockX).toBe(275);
});
test('Driftwood Dock responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Driftwood Dock');
 await page.getByRole('button',{name:'Play Pocket Driftwood Dock',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(120,372,120,30).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*275/360,y:box.height*300/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(120,372,120,30).data));
 expect(after).not.toEqual(before);
});
