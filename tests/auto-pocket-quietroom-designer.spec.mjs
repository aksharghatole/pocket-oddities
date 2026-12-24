import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-quietroom-designer.js',import.meta.url),'utf8');
const plans=[[[0,1],[2,2],[3,2]],[[0,2],[2,1],[3,1]],[[0,1],[2,3],[3,3]]];
function boot(){
 let factory,metadata;
 const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},T(){}},controls(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return {game,state,api,metadata};
}
test('all three acoustic rooms can be quieted with the designed panel placements',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Quietroom Designer');
 for(const plan of plans){for(const [x,y] of plan)g.game.tap(36+x*72+35,126+y*62+29);g.game.action('submit');}
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('incomplete design cannot be submitted',()=>{const g=boot();g.game.tap(71,155);g.game.action('submit');expect(g.state.room).toBe(0);expect(g.state.misses).toBe(0);});
test('failed inspection clears panels and three failures end the shift',()=>{
 const g=boot();for(let i=0;i<3;i++){for(const [x,y] of [[1,1],[1,2],[2,1]])g.game.tap(36+x*72+35,126+y*62+29);g.game.action('submit');}
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('undo removes the most recently placed panel',()=>{const g=boot();g.game.tap(71,155);g.game.tap(143,155);g.game.action('undo');expect(g.state.panels.length).toBe(1);});
test('restart clears room progress, score, misses and timer',()=>{const g=boot();for(const [x,y] of plans[0])g.game.tap(36+x*72+35,126+y*62+29);g.game.action('submit');g.game.action('restart');expect(g.state.room).toBe(0);expect(g.state.panels).toEqual([]);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(110);});\ntest('timeout ends the inspection',()=>{const g=boot();g.game.update(111);expect(g.api.result.won).toBe(false);});
test('touchscreen can place and submit the complete three-room design',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Quietroom Designer');
 await page.getByRole('button',{name:'Play Pocket Quietroom Designer',exact:true}).tap();
 const arena=page.locator('#arena');await arena.evaluate(el=>el.scrollIntoView({block:'center'}));const box=await arena.boundingBox();
 for(const plan of plans){for(const [x,y] of plan)await arena.tap({position:{x:box.width*(71+x*72)/360,y:box.height*(155+y*62)/450}});
 await page.getByRole('button',{name:'TEST ROOM'}).tap();}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});