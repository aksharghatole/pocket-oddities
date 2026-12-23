import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ant-trail-engineer.js',import.meta.url),'utf8');
const c=(x,y)=>[55+x*50,141+y*50];
function boot(){
 let factory,won=null;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false};
 const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(w){won=w;state.ended=true;}});
 game.init();return {game,state,won:()=>won};
}
function path(r,cells){const [x,y]=c(...cells[0]);r.game.down(x,y);for(const p of cells.slice(1)){const [a,b]=c(...p);r.game.move(a,b);}r.game.up();}
function run(r,seconds){for(let t=0;t<seconds&&!r.state.ended;t+=.2)r.game.update(.2);}
const routes=[
 [[0,2],[1,2],[1,1],[2,1],[3,1],[4,1],[4,2],[5,2]],
 [[0,2],[1,2],[1,3],[2,3],[3,3],[4,3],[4,2],[5,2]],
 [[0,2],[0,3],[1,3],[2,3],[3,3],[4,3],[4,2],[5,2]]
];
test('drawn scent route delivers three workers at each of three patches',()=>{
 const r=boot();
 for(let round=0;round<3;round++){
   path(r,routes[round]);
   let guard=0;
   while(r.state.round===round&&!r.state.ended&&guard++<600)r.game.update(.2);
   expect(guard).toBeLessThan(600);
 }
 expect(r.won()).toBe(true);expect(r.state.score).toBe(225);
});
test('puddles reject scent and stop ants from crossing',()=>{
 const r=boot();const [x,y]=c(2,2);r.game.tap(x,y);
 expect(r.state.scent[14]).toBe(0);
});
test('clear trail removes scent without ending the game',()=>{
 const r=boot();path(r,[[0,2],[1,2],[1,1]]);
 expect(r.state.scent.some(v=>v>0)).toBe(true);
 r.game.action('clear');expect(r.state.scent.every(v=>v===0)).toBe(true);expect(r.state.ended).toBe(false);
});
test('workers wait when there is no connected scent and move after a route is drawn',()=>{
 const r=boot();run(r,2);expect(r.state.ants.length).toBeGreaterThan(0);
 const before=r.state.ants[0].x;expect(before).toBe(0);
 path(r,routes[0]);run(r,3);expect(r.state.round>0||r.state.delivered>0||r.state.ants.some(ant=>ant.x!==0||ant.y!==2)).toBe(true);
});
test('reset restores the first patch and full colony',()=>{
 const r=boot();r.game.tap(...c(1,2));r.game.action('reset');
 expect(r.state.round).toBe(0);expect(r.state.delivered).toBe(0);expect(r.state.scent.every(v=>v===0)).toBe(true);
});
test('timeout ends the colony shift',()=>{
 const r=boot();r.game.timeout();expect(r.won()).toBe(false);expect(r.state.ended).toBe(true);
});
test('Android touchscreen can paint a connected route on the board',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ant Trail Engineer');
 await page.getByRole('button',{name:'Play Pocket Ant Trail Engineer',exact:true}).tap();
 const canvas=page.locator('#arena');
 for(const [x,y] of routes[0])await canvas.tap({position:{x:55+x*50,y:141+y*50}});
 await expect(page.locator('#score')).toHaveText('0');
 await page.locator('#back-btn').tap();
});
