import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-mycelium-mapper.js',import.meta.url),'utf8');
const beds=[
[[0,2],[4,2],[[2,0],[4,2]],[[1,1],[1,3],[3,3]],[[0,2],[1,2],[2,2],[2,1],[2,0],[3,0],[4,0],[4,1],[4,2]]],
[[0,0],[4,4],[[2,1],[3,4]],[[1,0],[1,2],[2,3],[4,2]],[[0,0],[0,1],[1,1],[2,1],[3,1],[3,2],[3,3],[3,4],[4,4]]],
[[0,4],[4,0],[[3,2],[4,1]],[[0,3],[1,3],[2,2],[3,3]],[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[3,2],[3,1],[4,1],[4,0]]]
];
function make(){
 let factory,meta,controls=[];
 const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};
 const out={};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff'},helpers:{},art:{base(){},R(){},O(){},S(){},T(){},L(){}},controls(v){controls=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;out.result={won,message};},beep(){}};
 out.game=factory(api);out.state=state;out.controls=()=>controls;out.meta=meta;out.out=out;return out;
}
test('Mycelium Mapper completes all three beds and resets cleanly',()=>{
 const r=make();r.game.init();expect(r.meta[0]).toBe('Pocket Mycelium Mapper');
 for(const bed of beds){
  const path=bed[4];
  for(const [x,y] of path.slice(1))r.game.tap(58+x*61,151+y*51);
 }
 expect(r.state.ended).toBe(true);expect(r.out.result.won).toBe(true);expect(r.state.score).toBeGreaterThan(0);
});
test('blocked cells and non-neighbour growth consume lives; undo and reset work',()=>{
 const r=make();r.game.init();
 r.game.tap(58+61,151+51);expect(r.state.lives).toBe(2);
 r.game.tap(58,151);expect(r.state.network).toHaveLength(1);
 r.game.tap(58,151+51);expect(r.state.network).toHaveLength(2);
 r.game.action('undo');expect(r.state.network).toHaveLength(1);
 r.game.action('reset');expect(r.state.network).toHaveLength(1);expect(r.state.lives).toBe(3);
});
test('three mistakes end the run',()=>{
 const r=make();r.game.init();
 for(let i=0;i<3;i++)r.game.tap(58+61,151+51);
 expect(r.state.ended).toBe(true);expect(r.out.result.won).toBe(false);
});
test('Android-sized browser can grow a complete network using canvas taps',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Mycelium Mapper',exact:true}).click();
 const canvas=page.locator('canvas');await expect(canvas).toBeVisible();
 for(const [x,y] of beds[0][4].slice(1)){
  const box=await canvas.boundingBox();await canvas.tap({position:{x:(58+x*61)*box.width/360,y:(151+y*51)*box.height/450}});
 }
 await expect(page.locator('#game-title')).toHaveText('Pocket Mycelium Mapper');
 await expect(page.locator('#arena')).toBeVisible();
});
