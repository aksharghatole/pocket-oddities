import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-quake-reader.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory,result=null;
 const state={score:0,ended:false};
 const api={
  state,
  art:Object.fromEntries(['base','R','L','T'].map(k=>[k,()=>{}])),
  colors:{mint:'#79efc4',yellow:'#ffe18d',white:'#f7f7ff',muted:'#9faecc'},
  controls(rows){api.buttons=rows;},
  addScore(n=1){state.score+=n;},
  beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}
 };
 const document={getElementById(){return null;}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}},document},{timeout:1000});
 const game=factory(api);game.init();
 return{game,state,api,metadata,result:()=>result};
}
const answers=[['near','low'],['mid','moderate'],['far','high']];
function solve(g){for(const [distance,magnitude] of answers){g.game.action(distance);g.game.action(magnitude);g.game.action('submit');}}

test('registers a seismic trace puzzle with thumb-sized reading controls',()=>{
 const g=setup();g.game.draw();
 expect(g.metadata.slice(0,2)).toEqual(['Pocket Quake Reader','puzzle']);
 expect(g.api.buttons.map(x=>x[1])).toEqual(['near','mid','far','low','moderate','high','submit','restart']);
});
test('decodes all three stations for a 60-point survey win',()=>{
 const g=setup();solve(g);
 expect(g.result()?.won).toBe(true);expect(g.state.readings).toBe(3);expect(g.state.score).toBe(60);
});
test('requires both readings before accepting a trace',()=>{
 const g=setup();g.game.action('near');g.game.action('submit');
 expect(g.state.lives).toBe(3);expect(g.state.station).toBe(0);expect(g.state.score).toBe(0);
});
test('a wrong distance or magnitude costs one attempt but keeps the station active',()=>{
 const g=setup();g.game.action('far');g.game.action('low');g.game.action('submit');
 expect(g.state.lives).toBe(2);expect(g.state.station).toBe(0);expect(g.state.score).toBe(0);
});
test('three incorrect readings end the survey',()=>{
 const g=setup();
 for(let i=0;i<3;i++){g.game.action('far');g.game.action('high');g.game.action('submit');}
 expect(g.result()?.won).toBe(false);expect(g.state.lives).toBe(0);
});
test('restart restores the first station, score, attempts and timer',()=>{
 const g=setup();g.game.action('near');g.game.action('low');g.game.action('submit');g.game.action('restart');
 expect(g.state.station).toBe(0);expect(g.state.readings).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.lives).toBe(3);expect(g.state.t).toBe(100);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished survey',()=>{
 const g=setup();g.game.timeout();expect(g.result()?.won).toBe(false);
});
test('compact Android touchscreen can decode all three stations',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Quake Reader');
 await page.getByRole('button',{name:'Play Pocket Quake Reader',exact:true}).tap();
 for(const [distance,magnitude] of [['NEAR','LOW'],['MID','MODERATE'],['FAR','HIGH']]){
  await page.getByRole('button',{name:distance,exact:true}).tap();
  await page.getByRole('button',{name:magnitude,exact:true}).tap();
  await page.getByRole('button',{name:'READ TRACE',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
});
