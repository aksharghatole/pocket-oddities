import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-sandcastle-steward.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const waves=[['N',2],['E',2],['W',2],['S',2],['N',3],['E',3]];
test('Sandcastle Steward spends sand to deflect all six waves',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Sandcastle Steward');
 for(const [side,height] of waves){while(g.state.walls[side]<height)g.game.action(({N:'north',E:'east',W:'west',S:'south'})[side]);g.game.action('brace');}
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(120);expect(g.state.breaches).toBe(0);
});
test('Sandcastle Steward loses after three unbraced walls break',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.action('brace');
 expect(g.api.result.won).toBe(false);expect(g.state.breaches).toBe(3);
});
test('Sandcastle Steward enforces sand supply and wall cap',()=>{
 const g=start();g.game.action('north');g.game.action('north');g.game.action('north');expect(g.state.walls.N).toBe(3);expect(g.state.sand).toBe(0);
});
test('Sandcastle Steward is touch-playable on compact Android',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sandcastle Steward');
 await page.getByRole('button',{name:'Play Pocket Sandcastle Steward',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(140,129,45,40).data));
 const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width/2,y:box.height*147/450}});await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(140,129,45,40).data));
 expect(after).not.toEqual(before);
});
