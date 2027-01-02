import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fly-tyer.js',import.meta.url),'utf8');
const recipes=[{hook:2,thread:0,hackle:0,wraps:3},{hook:1,thread:1,hackle:1,wraps:2},{hook:3,thread:2,hackle:2,wraps:4}];
function verifySource(){let factory;const window={PocketOddities:{register(_m,f){factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0};let result;const api={state,helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result={won,message};}};const game=factory(api);game.init();for(const p of recipes){while(state.hook<p.hook)game.action('hook-up');while(state.hook>p.hook)game.action('hook-down');for(let i=0;i<p.thread;i++)game.action('thread-next');for(let i=0;i<p.hackle;i++)game.action('hackle-next');for(let i=0;i<p.wraps;i++)game.action('wind');game.action('finish');}return result;}
test('recipe logic completes all three flies',()=>expect(verifySource()?.won).toBe(true));
test('compact Android touchscreen ties all three patterns',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Fly Tyer',exact:true}).tap();
 const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(6);
 const tap=async(i,n=1)=>{for(let k=0;k<n;k++)await controls.nth(i).tap();};
 const fly=async(hook,thread,hackle,wraps)=>{
   await tap(hook===1?0:1,Math.abs(hook-1));
   await tap(2,thread);await tap(3,hackle);await tap(4,wraps);await tap(5);
 };
 await fly(2,0,0,3);await fly(1,1,1,2);await fly(3,2,2,4);
 await expect(page.getByText(/Three flies tied cleanly/i)).toBeVisible();
});
