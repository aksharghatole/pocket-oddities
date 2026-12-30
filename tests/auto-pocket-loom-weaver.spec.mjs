import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-loom-weaver.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),colors:{yellow:'#fc0',white:'#fff',mint:'#0f0',muted:'#888'},controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{game,state,api,metadata};
}
const rows=[
 [[1,0,1,0],[0,1,0,1],[1,1,0,0],[0,0,1,1]],
 [[1,1,0,1],[0,1,1,0],[1,0,0,1],[0,1,0,0]],
 [[0,1,1,0],[1,0,1,1],[1,1,0,0],[0,0,1,1]]
];
function weaveRow(g,pattern){
  pattern.forEach((v,i)=>{if(v)g.game.tap(76+i*69,280);});
  g.game.action('weave');
}
test('registers one loom game with touch-first controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Loom Weaver');
  expect(g.api.buttons.map(x=>x[1])).toEqual(['weave','clear','restart']);
});
test('weaves all twelve rows across three textile designs',()=>{
  const g=boot();
  for(const design of rows)for(const row of design)weaveRow(g,row);
  expect(g.api.result.won).toBe(true);
  expect(g.state.score).toBe(420);
  expect(g.state.level).toBe(3);
});
test('a mismatched row consumes one snag and clears picks',()=>{
  const g=boot();g.game.tap(76,280);g.game.action('weave');
  expect(g.state.errors).toBe(1);
  expect(g.state.picks).toEqual([0,0,0,0]);
});
test('four snags end the weaving shift',()=>{
  const g=boot();
  for(let i=0;i<4;i++){g.game.tap(76,280);g.game.action('weave');}
  expect(g.api.result.won).toBe(false);
  expect(g.state.errors).toBe(4);
});
test('clear and restart reset the current row safely',()=>{
  const g=boot();g.game.tap(76,280);g.game.action('clear');
  expect(g.state.picks).toEqual([0,0,0,0]);
  weaveRow(g,rows[0][0]);g.game.action('restart');
  expect(g.state.level).toBe(1);expect(g.state.row).toBe(0);expect(g.state.score).toBe(0);
});
test('timeout ends an unfinished textile',()=>{
  const g=boot();g.game.update(121);
  expect(g.api.result.won).toBe(false);expect(g.state.timer).toBe(0);
});
test('compact Android touchscreen can select threads and weave a row',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Loom Weaver');
  await page.getByRole('button',{name:'Play Pocket Loom Weaver',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Loom Weaver');
  await page.locator('canvas').tap({position:{x:76,y:280}});
  await page.getByRole('button',{name:'WEAVE ROW',exact:true}).tap();
  await expect(page.locator('#game-controls')).toContainText('WEAVE ROW');
});