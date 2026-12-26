import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-coral-nursery.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory,result=null;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','S','T'].map(k=>[k,()=>{}])),
    colors:{mint:'#79efc4',yellow:'#ffe18d',white:'#f7f7ff',muted:'#9faecc'},
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,api,metadata,result:()=>result};
}
const reefs=[
  ['branching','massive','plate','branching'],
  ['massive','plate','plate','branching'],
  ['plate','massive','branching','massive']
];
const coords=[[95,220],[265,220],[95,315],[265,315]];
function restoreAll(g){
  for(const reef of reefs)for(let i=0;i<reef.length;i++){
    g.game.action(reef[i]);g.game.tap(...coords[i]);
  }
}
test('registers the reef-restoration strategy and thumb-sized species controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Coral Nursery','strategy']);
  expect(g.api.buttons.map(b=>b[1])).toEqual(['branching','massive','plate','restart']);
});
test('restores all twelve habitat sites for a 60-point win',()=>{
  const g=setup();restoreAll(g);
  expect(g.result()?.won).toBe(true);
  expect(g.state.restored).toBe(12);
  expect(g.state.score).toBe(60);
});
test('rejects a species that conflicts with the displayed habitat conditions',()=>{
  const g=setup();g.game.action('plate');g.game.tap(95,220);
  expect(g.state.lives).toBe(2);
  expect(g.state.restored).toBe(0);
  expect(g.state.score).toBe(0);
});
test('three habitat mismatches end the shift',()=>{
  const g=setup();
  for(let i=0;i<3;i++){g.game.action('plate');g.game.tap(95,220);}
  expect(g.result()?.won).toBe(false);
  expect(g.state.lives).toBe(0);
});
test('does not replace restored fragments or accept taps outside sites',()=>{
  const g=setup();g.game.action('branching');g.game.tap(95,220);
  g.game.action('plate');g.game.tap(95,220);g.game.tap(12,12);
  expect(g.state.restored).toBe(1);
  expect(g.state.score).toBe(5);
  expect(g.state.lives).toBe(3);
});
test('restart resets reef progress, score, lives and timer',()=>{
  const g=setup();g.game.tap(95,220);g.game.action('restart');
  expect(g.state.reef).toBe(0);expect(g.state.restored).toBe(0);
  expect(g.state.score).toBe(0);expect(g.state.lives).toBe(3);
  expect(g.state.t).toBe(105);expect(g.state.ended).toBe(false);
  expect(g.state.placed.flat().every(x=>x===null)).toBe(true);
});
test('timeout ends an unfinished restoration',()=>{
  const g=setup();g.game.timeout();
  expect(g.result()?.won).toBe(false);
});
test('compact Android touchscreen can restore every site',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Coral Nursery');
  await page.getByRole('button',{name:'Play Pocket Coral Nursery',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  for(const reef of reefs)for(let i=0;i<reef.length;i++){
    await page.getByRole('button',{name:reef[i].toUpperCase(),exact:true}).tap();
    const [x,y]=coords[i];
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  }
  await expect(page.locator('#score')).toHaveText('60');
});
