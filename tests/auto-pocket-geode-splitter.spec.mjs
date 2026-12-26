import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-geode-splitter.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Geode Splitter opens all three seams with timed strikes',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Geode Splitter');
 for(const phase of [0.28,0.72,0.46]){g.state.clock=phase*2;g.game.action('strike');}
 expect(g.api.result.won).toBe(true);expect(g.state.splits).toBe(3);expect(g.state.score).toBe(60);
});
test('Geode Splitter shatters after three mistimed strikes',()=>{
 const g=start();for(let i=0;i<3;i++){g.state.clock=0;g.game.tap(180,260);}
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Geode Splitter accepts a touch strike',()=>{
 const g=start();g.state.clock=.56;g.game.tap(180,260);expect(g.state.splits).toBe(1);
});
test('Geode Splitter responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Geode Splitter');
 await page.getByRole('button',{name:'Play Pocket Geode Splitter',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(80,360,200,32).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*180/360,y:box.height*260/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(80,360,200,32).data));
 expect(after).not.toEqual(before);
});
