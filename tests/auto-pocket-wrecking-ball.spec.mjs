import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-wrecking-ball.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Wrecking Ball topples three crates with aimed arcs',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Wrecking Ball');
 for(const y of [245,280,310]){g.game.tap(260,y);for(let i=0;i<100&&g.state.ball.active;i++)g.game.update(.012);}
 expect(g.api.result.won).toBe(true);expect(g.state.hits).toBe(3);expect(g.state.score).toBe(60);
});
test('Wrecking Ball ends after three missed arcs',()=>{
 const g=start();for(let i=0;i<3;i++){g.game.tap(120,190);for(let j=0;j<150&&g.state.ball.active;j++)g.game.update(.012);}
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Wrecking Ball touch tap launches at a chosen angle',()=>{
 const g=start();g.game.tap(250,250);expect(g.state.ball.active).toBe(true);
});
test('Wrecking Ball responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wrecking Ball');
 await page.getByRole('button',{name:'Play Pocket Wrecking Ball',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(40,230,280,130).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*260/360,y:box.height*245/450}});await page.waitForTimeout(180);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(40,230,280,130).data));
 expect(after).not.toEqual(before);
});
