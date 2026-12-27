import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-quilt-weaver.js',import.meta.url),'utf8');
const patterns=[
  [0,1,2,1,2,0,2,0,1],
  [2,2,1,0,1,0,1,0,2],
  [1,0,1,2,0,2,0,2,1]
];
function boot(){
  let metadata,factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T','S'].map(k=>[k,()=>{}])),
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){state.ended=true;result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game,result:()=>result};
}
function stitch(g,pattern){
  const centers=Array.from({length:9},(_,i)=>[85+(i%3)*95,260+Math.floor(i/3)*62]);
  pattern.forEach((color,i)=>{g.game.action(['yarn-gold','yarn-teal','yarn-indigo'][color]);g.game.tap(...centers[i]);});
  g.game.action('check');
}
test('registers the quilt game and yarn/check controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Quilt Weaver','puzzle']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['yarn-gold','yarn-teal','yarn-indigo','check','restart']);
  expect(g.state.cells).toHaveLength(9);expect(g.state.timer).toBe(105);
});
test('matches all three sample quilts for exactly 60 points',()=>{
  const g=boot();patterns.forEach(p=>stitch(g,p));
  expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);
});
test('does not submit an incomplete quilt',()=>{
  const g=boot();g.game.action('check');
  expect(g.state.misses).toBe(0);expect(g.state.round).toBe(0);expect(g.result()).toBeUndefined();
});
test('allows a patch to be restitched before submission',()=>{
  const g=boot();g.game.action('yarn-gold');g.game.tap(85,260);
  expect(g.state.cells[0]).toBe(0);
  g.game.action('yarn-indigo');g.game.tap(85,260);
  expect(g.state.cells[0]).toBe(2);
});
test('three incorrect completed quilts end the session',()=>{
  const g=boot();const wrong=Array(9).fill(0);
  for(let i=0;i<3;i++)stitch(g,wrong);
  expect(g.state.misses).toBe(3);expect(g.result().won).toBe(false);
});
test('restart clears score, pattern progress, timer and mistakes',()=>{
  const g=boot();stitch(g,patterns[0]);g.game.action('restart');
  expect(g.state.score).toBe(0);expect(g.state.round).toBe(0);
  expect(g.state.cells).toEqual(Array(9).fill(-1));expect(g.state.misses).toBe(0);
  expect(g.state.timer).toBe(105);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished quilting session',()=>{
  const g=boot();g.game.update(106);expect(g.result().won).toBe(false);
});
test('compact Android touchscreen completes all three quilts using canvas taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Quilt Weaver');
  await page.getByRole('button',{name:'Play Pocket Quilt Weaver',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Quilt Weaver');
  const canvas=page.locator('#arena');
  const size=await canvas.boundingBox();
  const tapCell=async(i)=>canvas.tap({position:{x:(85+(i%3)*95)*size.width/360,y:(260+Math.floor(i/3)*62)*size.height/450}});
  for(const pattern of patterns){
    for(let i=0;i<9;i++){
      await page.getByRole('button',{name:['GOLD YARN','TEAL YARN','INDIGO YARN'][pattern[i]],exact:true}).tap();
      await tapCell(i);
    }
    await page.getByRole('button',{name:'CHECK WEAVE',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
