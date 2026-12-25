import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-fossil-excavator.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {game,state,metadata,buttons,outcome:()=>outcome};
}
const sites=[[1,5,6],[4,8,12],[2,6,10]];
function completeSite(g,indices){for(const i of indices)g.game.tap(62+(i%4)*77,168+Math.floor(i/4)*65);}
test('registers an excavation puzzle with a restart control',()=>{const g=boot();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Fossil Excavator','puzzle']);expect(g.buttons.map(b=>b[1])).toEqual(['restart']);});
test('recovers all three fossils and earns 60 points',()=>{const g=boot();for(const cells of sites)completeSite(g,cells);expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);});
test('fragile inclusions add a crack without awarding points',()=>{const g=boot();g.game.tap(62+3*77,168);expect(g.state.cracks).toBe(1);expect(g.state.score).toBe(0);});
test('three damaged inclusions across sites end the excavation',()=>{const g=boot();g.game.tap(62+3*77,168);completeSite(g,sites[0]);g.game.tap(62+2*77,168);completeSite(g,sites[1]);g.game.tap(62+77,168+65);expect(g.outcome()?.won).toBe(false);expect(g.state.cracks).toBe(3);});
test('a tile cannot be excavated twice',()=>{const g=boot();g.game.tap(62+77,168);const brushes=g.state.brushes;g.game.tap(62+77,168);expect(g.state.brushes).toBe(brushes);});
test('eight strokes without finding the fossil consume a specimen and record a crack',()=>{const g=boot();for(const i of [0,2,4,7,8,9,10,11])g.game.tap(62+(i%4)*77,168+Math.floor(i/4)*65);expect(g.state.site).toBe(1);expect(g.state.cracks).toBe(1);expect(g.state.brushes).toBe(8);});
test('restart restores the first site and full brush allowance',()=>{const g=boot();g.game.tap(62+77,168);g.game.action('restart');expect(g.state.site).toBe(0);expect(g.state.brushes).toBe(8);expect(g.state.cracks).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(110);});
test('timeout ends an unfinished excavation',()=>{const g=boot();g.game.update(111);expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);});
test('canvas touch coordinates excavate the expected sediment cell',()=>{const g=boot();g.game.tap(62+77,168);expect(g.state.revealed).toContain(1);expect(g.state.brushes).toBe(7);});
test('compact Android touchscreen completes the three fossil sites',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fossil Excavator');
  await page.getByRole('button',{name:'Play Pocket Fossil Excavator',exact:true}).tap();
  const cells=[[1,5,6],[4,8,12],[2,6,10]];
  const canvas=page.locator('canvas');
  const box=await canvas.boundingBox();
  for(const site of cells)for(const index of site){
    const x=62+(index%4)*77,y=168+Math.floor(index/4)*65;
    await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
  }
  await expect(page.locator('#score')).toHaveText('60');
});