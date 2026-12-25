import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lightning-rod-engineer.js',import.meta.url),'utf8');
function boot(){
 let metadata,factory,result;
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game,result:()=>result};
}
const plans=[[1,11,21],[5,15,19],[3,11,21]];
function complete(g){for(const plan of plans){for(const i of plan)g.game.action('site-'+i);g.game.action('test');}}
test('registers a strategy game with test, clear and restart controls',()=>{const g=boot();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Lightning Rod Engineer','strategy']);expect(g.api.buttons.map(x=>x[1])).toEqual(['test','clear','restart']);});
test('grounds all three storm fronts for a perfect 60 points',()=>{const g=boot();complete(g);expect(g.result()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.stage).toBe(3);});
test('rejects blocked ground and building cells',()=>{const g=boot();g.game.action('site-0');g.game.action('site-2');expect(g.state.rods).toEqual([]);});
test('detects an uncovered building and allows a corrected layout',()=>{const g=boot();for(const i of [1,3,5])g.game.action('site-'+i);g.game.action('test');expect(g.state.mistakes).toBe(1);g.game.action('clear');for(const i of plans[0])g.game.action('site-'+i);g.game.action('test');expect(g.state.stage).toBe(1);});
test('three failed inspections end the shift',()=>{const g=boot();for(let n=0;n<3;n++){for(const i of [0,4,20])g.game.action('site-'+i);g.game.action('test');g.game.action('clear');}expect(g.result()?.won).toBe(false);expect(g.state.mistakes).toBe(3);});
test('restart restores the first storm front and timer',()=>{const g=boot();for(const i of plans[0])g.game.action('site-'+i);g.game.action('test');g.game.action('restart');expect(g.state.stage).toBe(0);expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(105);});
test('timeout ends an unfinished protection grid',()=>{const g=boot();g.game.update(106);expect(g.result()?.won).toBe(false);expect(g.state.remaining).toBe(0);});
test('compact Android touch flow completes all three grids',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lightning Rod Engineer');
 await page.getByRole('button',{name:'Play Pocket Lightning Rod Engineer',exact:true}).tap();
 const canvas=page.locator('#arena');
 for(const plan of plans){
  const box=await canvas.boundingBox();expect(box).not.toBeNull();
  for(const index of plan){const row=Math.floor(index/5),col=index%5;await page.touchscreen.tap(box.x+box.width*(60+col*60)/360,box.y+box.height*(156+row*52)/450);}
  await page.getByRole('button',{name:'TEST GRID',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});