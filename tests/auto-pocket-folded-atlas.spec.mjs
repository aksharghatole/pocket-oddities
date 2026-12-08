import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-folded-atlas.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){},wrap(){},panel(){},meter(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){},controls(c){api.buttons=c;}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
test('Folded Atlas aligns both landmarks through three distinct maps',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Folded Atlas');
 g.game.action('fold-left');expect(g.state.round).toBe(1);
 g.game.action('fold-up');expect(g.state.round).toBe(2);
 g.game.action('fold-left');g.game.action('fold-up');
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(75);
});
test('Folded Atlas rejects reusing a crease without consuming a fold',()=>{
 const g=start();g.game.action('fold-left');g.game.action('fold-up');g.game.action('fold-left');
 const height=g.state.height,folds=g.state.foldsLeft;
 g.game.action('fold-down');expect(g.state.height).toBe(height);expect(g.state.foldsLeft).toBe(folds);
 expect(g.state.note).toMatch(/already used/);
});
test('Folded Atlas gives three retries and then closes the atlas',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.action('fold-right');
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Folded Atlas draws the sheet and accepts canvas touch directions',()=>{
 const g=start();g.game.draw();g.game.tap(48,366);
 expect(g.state.round).toBe(1);expect(g.state.width).toBe(4);
 g.game.draw();expect(g.api.buttons).toHaveLength(4);
});
test('Folded Atlas times out an unfinished survey',()=>{
 const g=start();g.game.update(76);expect(g.api.result.won).toBe(false);
});
test('Folded Atlas responds to Android-sized canvas touch',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Folded Atlas');
 await page.getByRole('button',{name:'Play Pocket Folded Atlas',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(0,0,360,450).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*48/360,y:box.height*366/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(0,0,360,450).data));
 expect(after).not.toEqual(before);
});