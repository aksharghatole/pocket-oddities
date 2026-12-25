import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bee-dance-interpreter.js',import.meta.url),'utf8');
function boot(){
 let metadata,factory,outcome=null,buttons=[];
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,api,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
const answers=[['NE','FAR'],['SW','NEAR'],['E','MID']];
function solve(g){for(const [heading,distance] of answers){g.game.action('heading-'+heading);g.game.action('range-'+distance);g.game.action('deliver');}}
test('registers the dance-reading puzzle and accessible controls',()=>{const g=boot();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Bee Dance Interpreter','puzzle']);expect(g.buttons().map(b=>b[1])).toContain('deliver');});
test('decodes all three dances for a perfect 60 points',()=>{const g=boot();solve(g);expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.stage).toBe(3);});
test('wrong direction and distance each count as a misread',()=>{const g=boot();g.game.action('heading-N');g.game.action('range-FAR');g.game.action('deliver');expect(g.state.mistakes).toBe(1);expect(g.state.stage).toBe(0);});
test('three misread dances end the survey',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('deliver');expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);});
test('heading and distance choices are independent and constrained',()=>{const g=boot();g.game.action('heading-SW');g.game.action('range-MID');expect(g.state.heading).toBe('SW');expect(g.state.distance).toBe('MID');g.game.action('heading-INVALID');g.game.action('range-INVALID');expect(g.state.heading).toBe('SW');expect(g.state.distance).toBe('MID');});
test('restart restores the first dance and timer',()=>{const g=boot();g.game.action('heading-NE');g.game.action('range-FAR');g.game.action('deliver');g.game.action('restart');expect(g.state.stage).toBe(0);expect(g.state.score).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(100);});
test('timeout ends an unfinished nectar survey',()=>{const g=boot();g.game.update(101);expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);});
test('compact Android touch flow completes all three scout flights',async({page})=>{
 await page.setViewportSize({width:320,height:700});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bee Dance Interpreter');
 await page.getByRole('button',{name:'Play Pocket Bee Dance Interpreter',exact:true}).tap();
 for(const [heading,distance] of answers){
  const headingLabels={NE:'NORTH-EAST',SW:'SOUTH-WEST',E:'EAST'};
  await page.getByRole('button',{name:headingLabels[heading],exact:true}).tap();
  await page.getByRole('button',{name:distance,exact:true}).tap();
  await page.getByRole('button',{name:'SEND FORAGERS',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
