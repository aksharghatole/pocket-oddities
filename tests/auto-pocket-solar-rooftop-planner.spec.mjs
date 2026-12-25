import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-solar-rooftop-planner.js',import.meta.url),'utf8');
const picks=[[0,1,2,6],[1,2,3,4],[0,2,3,5]];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,outcome:()=>outcome};
}
function place(g,indices){for(const i of indices)g.game.tap(72+(i%3)*104,179+Math.floor(i/3)*78);}
function complete(g){for(const row of picks){place(g,row);g.game.action('submit');}}
test('registers one strategy game and accessible array actions',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Solar Rooftop Planner','strategy']);
  expect(g.buttons.map(b=>b[1])).toEqual(['submit','restart']);
});
test('completes three roof plans for 60 points',()=>{
  const g=boot();complete(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.roof).toBe(3);
});
test('requires exactly four panels before inspection',()=>{
  const g=boot();place(g,[0,1,2]);g.game.action('submit');
  expect(g.state.roof).toBe(0);expect(g.state.mistakes).toBe(0);
  expect(g.state.note).toContain('exactly four');
});
test('caps the array at four panels and allows removing a panel',()=>{
  const g=boot();place(g,[0,1,2,3]);g.game.tap(280,335);
  expect(g.state.selected).toHaveLength(4);
  g.game.tap(72,179);expect(g.state.selected).toHaveLength(3);
});
test('rejects low-output arrays and clears the failed layout',()=>{
  const g=boot();place(g,[4,5,7,8]);g.game.action('submit');
  expect(g.state.mistakes).toBe(1);expect(g.state.selected).toHaveLength(0);
  expect(g.state.roof).toBe(0);
});
test('three failed inspections end the installation shift',()=>{
  const g=boot();
  for(let i=0;i<3;i++){place(g,[4,5,7,8]);g.game.action('submit');}
  expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);
});
test('restart resets roofs, score, mistakes and timer',()=>{
  const g=boot();place(g,[0,1,2,6]);g.game.action('submit');g.game.action('restart');
  expect(g.state.roof).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(100);
  expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished installation',()=>{
  const g=boot();g.game.update(101);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('draw is safe during selection and after victory',()=>{
  const g=boot();g.game.draw();complete(g);g.game.draw();
  expect(g.outcome()?.won).toBe(true);
});
test('compact Android touchscreen flow installs all three arrays',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Solar Rooftop Planner');
  await page.getByRole('button',{name:'Play Pocket Solar Rooftop Planner',exact:true}).tap();
  for(const row of picks){
    const canvas=page.locator('canvas');
    const box=await canvas.boundingBox();
    for(const i of row){
      const logicalX=72+(i%3)*104,logicalY=179+Math.floor(i/3)*78;
      await canvas.tap({position:{x:logicalX*box.width/360,y:logicalY*box.height/450}});
    }
    await page.getByRole('button',{name:'INSPECT ARRAY',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
