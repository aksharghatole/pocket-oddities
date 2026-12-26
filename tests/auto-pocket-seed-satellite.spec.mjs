import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-seed-satellite.js',import.meta.url),'utf8');
function start(){
 let factory,metadata;
 const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(src,{window},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{game,state,api,metadata};
}
const wrap=a=>((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
const clearance=s=>Math.min(...s.pins.map(pin=>{const d=Math.abs(wrap(pin+s.rotation)-Math.PI/2);return Math.min(d,Math.PI*2-d);}));
test('Seed Satellite plants five sprouts through open orbital gaps',()=>{
 const g=start();expect(g.metadata[0]).toBe('Pocket Seed Satellite');
 for(let planted=0;planted<5;planted++){
  let found=false;
  for(let i=0;i<500;i++){
   g.state.rotation=wrap(i*.025);
   if(clearance(g.state)>.38){g.game.action('launch');found=true;break;}
  }
  expect(found).toBe(true);
 }
 expect(g.api.result.won).toBe(true);expect(g.state.planted).toBe(5);expect(g.state.score).toBe(80);
});
test('Seed Satellite ends after three orbital collisions',()=>{
 const g=start();g.state.rotation=wrap(Math.PI/2-g.state.pins[0]);
 for(let i=0;i<3;i++)g.game.action('launch');
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('Seed Satellite accepts the launch zone as a touch target',()=>{
 const g=start();g.game.tap(180,394);
 expect(g.state.planted).toBe(1);expect(g.state.score).toBe(12);expect(g.state.ended).toBe(false);
});
test('Seed Satellite is touch-playable on a compact Android viewport',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seed Satellite');
 await page.getByRole('button',{name:'Play Pocket Seed Satellite',exact:true}).tap();
 const canvas=page.locator('#arena');
 const before=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(125,40,110,20).data));
 const box=await canvas.boundingBox();
 await canvas.tap({position:{x:box.width/2,y:box.height*394/450}});
 await page.waitForTimeout(80);
 const after=await page.evaluate(()=>Array.from(document.querySelector('#arena').getContext('2d').getImageData(125,40,110,20).data));
 expect(after).not.toEqual(before);
});
