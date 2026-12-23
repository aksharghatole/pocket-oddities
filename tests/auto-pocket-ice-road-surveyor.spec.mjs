import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ice-road-surveyor.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};
}
function choose(g,r,c){g.state.selected=r+','+c;}
function surveyDrive(g,r,c){
  choose(g,r,c);g.game.action('probe');
  if([[1,2],[2,1],[2,3]].some(([a,b])=>a===r&&b===c))g.game.action('plank');
  g.game.action('drive');
}
test('registers an ice survey with four thumb controls and a safe starting tile',()=>{const g=boot();expect(g.metadata[0]).toBe('Pocket Ice Road Surveyor');expect(g.api.buttons).toHaveLength(4);expect(g.state.surveyed.has('0,0')).toBe(true);expect(g.state.planks).toBe(2);});
test('unprobed and non-neighboring tiles cannot be crossed',()=>{const g=boot();choose(g,0,1);g.game.action('drive');expect(g.state.col).toBe(0);expect(g.state.moves).toBe(0);choose(g,2,2);g.game.action('probe');g.game.action('drive');expect(g.state.row).toBe(0);});
test('thin ice requires a plank and unsafe ice costs a crack',()=>{const g=boot();choose(g,0,1);g.game.action('probe');choose(g,1,0);g.game.action('probe');g.game.action('drive');expect(g.state.cracks).toBe(1);choose(g,0,1);g.game.action('drive');expect(g.state.col).toBe(1);});
test('two planks allow the sled to reach the far shore',()=>{const g=boot();surveyDrive(g,0,1);surveyDrive(g,1,1);surveyDrive(g,1,2);surveyDrive(g,2,2);surveyDrive(g,2,3);surveyDrive(g,3,3);surveyDrive(g,4,3);surveyDrive(g,4,4);expect(g.result().won).toBe(true);expect(g.state.moves).toBe(8);expect(g.state.score).toBe(80);expect(g.state.planks).toBe(0);});
test('three cracks end the run and restart restores the lake',()=>{const g=boot();for(const [r,c] of [[1,0],[1,0],[1,0]]){choose(g,r,c);g.game.action('probe');g.game.action('drive');}expect(g.result().won).toBe(false);g.game.action('restart');expect(g.state.ended).toBe(false);expect(g.state.row).toBe(0);expect(g.state.col).toBe(0);expect(g.state.cracks).toBe(0);});
test('timeout ends an unfinished rescue',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen probes, reinforces and drives the first two tiles',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ice Road Surveyor');
  await page.getByRole('button',{name:'Play Pocket Ice Road Surveyor',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  const tapCell=async(r,c)=>canvas.tap({position:{x:(84+c*48)*box.width/360,y:(136+r*48)*box.height/450}});
  await tapCell(0,1);await page.getByRole('button',{name:'PROBE ICE'}).tap();await page.getByRole('button',{name:'DRIVE SLED'}).tap();
  await tapCell(1,1);await page.getByRole('button',{name:'PROBE ICE'}).tap();await page.getByRole('button',{name:'DRIVE SLED'}).tap();
  await tapCell(1,2);await page.getByRole('button',{name:'PROBE ICE'}).tap();await page.getByRole('button',{name:'USE PLANK'}).tap();await page.getByRole('button',{name:'DRIVE SLED'}).tap();
  await expect(page.locator('#score')).toHaveText('30');
});
