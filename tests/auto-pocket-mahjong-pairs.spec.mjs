import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-mahjong-pairs.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:Object.fromEntries(['base','R','O','S','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},addScore(value=1){state.score+=value;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function isFree(state,tile){
  if(tile.removed)return false;
  const row=state.tiles.filter(t=>!t.removed&&t.row===tile.row);
  return !row.some(t=>t.col===tile.col-1)||!row.some(t=>t.col===tile.col+1);
}
function solve(g){
  const startingRound=g.state.round;
  while(g.state.round===startingRound&&!g.state.tiles.every(t=>t.removed)){
    const free=g.state.tiles.filter(t=>isFree(g.state,t));
    const pair=free.find((a,i)=>free.slice(i+1).some(b=>b.value===a.value));
    if(!pair)throw new Error('No matching exposed pair');
    const other=free.find(t=>t!==pair&&t.value===pair.value);
    g.game.tap(pair.x,pair.y);g.game.tap(other.x,other.y);
  }
}
test('registers Mahjong Pairs with restart and a 120-second timer',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Mahjong Pairs');
  expect(g.buttons.map(x=>x[1])).toEqual(['restart']);expect(g.state.t).toBe(120);
});
test('all three layouts clear for exactly 60 points',()=>{
  const g=boot();for(let i=0;i<3;i++){solve(g);if(i<2)expect(g.state.round).toBe(i+1);}
  expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);g.game.draw();expect(g.state.round).toBe(3);
});
test('a mismatched pair counts once and leaves both tiles in play',()=>{
  const g=boot();const free=g.state.tiles.filter(t=>isFree(g.state,t));
  g.game.tap(free[0].x,free[0].y);
  const wrong=free.find(t=>t!==free[0]&&t.value!==free[0].value);
  g.game.tap(wrong.x,wrong.y);
  expect(g.state.misses).toBe(1);expect(g.state.score).toBe(0);
  expect(g.state.tiles.every(t=>!t.removed)).toBe(true);
});
test('three mismatches end the session',()=>{
  const g=boot();
  for(let n=0;n<3;n++){
    const free=g.state.tiles.filter(t=>isFree(g.state,t));
    g.game.tap(free[0].x,free[0].y);
    const wrong=free.find(t=>t!==free[0]&&t.value!==free[0].value);
    g.game.tap(wrong.x,wrong.y);
  }
  expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('covered interior tiles cannot be selected',()=>{
  const g=boot();const middle=g.state.tiles.find(t=>t.row===0&&t.col===2);
  g.game.tap(middle.x,middle.y);expect(g.state.selected).toBe(null);
});
test('restart resets removed tiles and timeout ends an unfinished table',()=>{
  const g=boot();solve(g);expect(g.state.round).toBe(1);
  g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.tiles.every(t=>!t.removed)).toBe(true);
  g.game.update(121);expect(g.outcome()?.won).toBe(false);
});
test('draws the table and distinguishes selected and exposed tiles',()=>{
  const calls=[];let factory;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,create)=>{factory=create;}}}},{timeout:1000});
  const api={state:{score:0,ended:false,round:0,misses:0,t:120,selected:null,tiles:[],note:'Match tiles',feedback:''},
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:{base(){},R(...a){calls.push(['R',...a]);},O(){},S(...a){calls.push(['S',...a]);},L(){},T(...a){calls.push(['T',...a]);}},
    controls(){},addScore(){},beep(){},finish(){}};
  const game=factory(api);game.init();game.draw();
  expect(calls.some(x=>x[0]==='T'&&x[1]==='MAHJONG PAIRS')).toBe(true);
  expect(calls.filter(x=>x[0]==='R').length).toBeGreaterThan(10);
});
test('320px Android touchscreen clears all three mahjong layouts',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mahjong Pairs');
  await page.getByRole('button',{name:'Play Pocket Mahjong Pairs',exact:true}).tap();
  const canvas=page.locator('canvas'),box=await canvas.boundingBox();
  const tap=async(x,y)=>canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
  const pair=async(a,b)=>{await tap(a[0],a[1]);await tap(b[0],b[1]);};
  const L=52,R=308,TL=210,BL=292,C=180;
  await pair([L,TL],[R,BL]);await pair([R,TL],[L,BL]);await pair([L,TL],[R,BL]);await pair([R,TL],[L,BL]);await pair([C,TL],[C,BL]);
  await pair([L,TL],[R,BL]);await pair([R,TL],[L,BL]);await pair([L+64,TL],[R-64,BL]);await pair([R-64,TL],[L+64,BL]);await pair([C,TL],[C,BL]);
  await pair([L,TL],[R,BL]);await pair([R,TL],[L,BL]);await pair([L+64,TL],[R-64,BL]);await pair([R-64,TL],[L+64,BL]);await pair([C,TL],[C,BL]);
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
