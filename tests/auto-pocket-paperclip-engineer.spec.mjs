import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-paperclip-engineer.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;
 const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const nodes=[[40,225],[112,140],[112,310],[180,112],[180,225],[180,338],[248,140],[248,310],[320,225]];
const routes=[[0,2,7,11],[1,4,8,11],[1,5,10,12]];
function choose(g,i){const [u,v]=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,4],[3,6],[4,6],[4,7],[5,7],[6,8],[7,8]][i];g.game.tap((nodes[u][0]+nodes[v][0])/2,(nodes[u][1]+nodes[v][1])/2);}
test('Paperclip Engineer carries all three heavier parcels on safe routes',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Paperclip Engineer');
 for(const route of routes){for(const edge of route)choose(g,edge);g.game.action('test-bridge');}
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(72);
});
test('Paperclip Engineer ends after three failed bridge tests',()=>{
 const g=start();for(let i=0;i<3;i++)g.game.action('test-bridge');
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Paperclip Engineer caps clips and allows rerouting',()=>{
 const g=start();for(const i of [0,1,2,3,4])choose(g,i);
 expect(g.state.clips).toEqual([0,1,2,3]);choose(g,3);expect(g.state.clips).toEqual([0,1,2]);
});
test('Paperclip Engineer is playable by touch on a compact Android viewport',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paperclip Engineer');
 await page.getByRole('button',{name:'Play Pocket Paperclip Engineer',exact:true}).tap();
 const c=page.locator('#arena');
 const tapAt=async(x,y)=>{const b=await c.boundingBox();await c.tap({position:{x:b.width*x/360,y:b.height*y/450}});await page.waitForTimeout(60);};
 for(const route of routes){
  for(const i of route){const [u,v]=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,4],[3,6],[4,6],[4,7],[5,7],[6,8],[7,8]][i];await tapAt((nodes[u][0]+nodes[v][0])/2,(nodes[u][1]+nodes[v][1])/2);}
  await tapAt(100,393);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
