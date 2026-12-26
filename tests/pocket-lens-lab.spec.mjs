import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lens-lab.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(b){api.buttons=b;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers a three-channel additive-light puzzle',()=>{const r=setup();expect(r.metadata.slice(0,2)).toEqual(['Pocket Lens Lab','puzzle']);expect(r.api.buttons).toHaveLength(7);expect(()=>r.game.draw()).not.toThrow();});
test('matches all three spectral recipes and scores each calibration',()=>{const r=setup();[[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1]].forEach((_,round)=>{const target=[[3,1,0],[0,3,2],[2,0,3]][round];for(let i=0;i<3;i++)for(let n=0;n<target[i];n++)r.game.action(['r+','g+','b+'][i]);});expect(r.api.result.won).toBe(true);expect(r.state.score).toBe(75);});
test('minus controls cannot drive a channel below zero and reset clears exposure',()=>{const r=setup();r.game.action('r-');expect([...r.state.mix]).toEqual([0,0,0]);r.game.action('g+');r.game.action('reset');expect([...r.state.mix]).toEqual([0,0,0]);expect(r.state.moves).toBe(0);});
test('compact Android touch can tune a light channel on the canvas',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lens Lab');await page.getByRole('button',{name:'Play Pocket Lens Lab',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Lens Lab');const canvas=page.locator('#arena');await canvas.evaluate(el=>el.scrollIntoView({block:'center'}));const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width*.25,y:box.height*.78}});await expect(page.locator('#instruction')).toContainText(/lens|beam|spectrum|recipe/i);});
