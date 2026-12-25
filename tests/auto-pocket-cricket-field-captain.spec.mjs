import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cricket-field-captain.js',import.meta.url),'utf8');
const positions=[[82,168],[126,112],[234,112],[278,168],[238,310],[88,310]];
const plans=[{line:'off',field:[0,1,2]},{line:'middle',field:[3,4,5]},{line:'leg',field:[0,4,5]}];
function setup(){
 let metadata,factory,result=null;
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
  colors:{yellow:'#ffe18d',mint:'#79efc4',pink:'#ff9ab0',white:'#f7f7ff',muted:'#9faecc'},
  controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};
}
function place(g,field){for(const i of field)g.game.tap(...positions[i]);}
function solve(g){for(const p of plans){place(g,p.field);g.game.action(p.line);g.game.action('set');}}
test('registers a cricket field strategy with six position and three bowling-line controls',()=>{
 const g=setup();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Cricket Field Captain','strategy']);
 expect(g.api.buttons.map(x=>x[1])).toEqual(['off','middle','leg','set','clear','restart']);
});
test('three correct fields shut down the scoring lanes for a 60-point win',()=>{
 const g=setup();solve(g);expect(g.result()?.won).toBe(true);expect(g.state.inning).toBe(3);expect(g.state.score).toBe(60);
});
test('requires exactly three fielders before a field can be set',()=>{
 const g=setup();g.game.tap(...positions[0]);g.game.action('off');g.game.action('set');
 expect(g.state.errors).toBe(0);expect(g.state.inning).toBe(0);expect(g.state.score).toBe(0);
});
test('a wrong bowling line or field costs one review but keeps the same batter',()=>{
 const g=setup();place(g,[0,1,2]);g.game.action('middle');g.game.action('set');
 expect(g.state.errors).toBe(1);expect(g.state.inning).toBe(0);expect(g.state.score).toBe(0);
});
test('three exposed fields end the innings',()=>{
 const g=setup();place(g,[0,1,2]);for(let i=0;i<3;i++){g.game.action('middle');g.game.action('set');}
 expect(g.result()?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('clear removes placed fielders and restart restores the first plan',()=>{
 const g=setup();place(g,[0,1,2]);g.game.action('clear');expect(g.state.selected).toEqual([]);
 place(g,[0,1,2]);g.game.action('off');g.game.action('set');g.game.action('restart');
 expect(g.state.inning).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.selected).toEqual([]);expect(g.state.t).toBe(110);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished innings',()=>{const g=setup();g.game.timeout();expect(g.result()?.won).toBe(false);});
test('compact Android touchscreen can set all three fields using canvas taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cricket Field Captain');
 await page.getByRole('button',{name:'Play Pocket Cricket Field Captain',exact:true}).tap();
 const plans=[{line:'OFF LINE',field:[0,1,2]},{line:'MIDDLE LINE',field:[3,4,5]},{line:'LEG LINE',field:[0,4,5]}];
 for(const p of plans){
  const arena=page.locator('#arena');const box=await arena.boundingBox();
  for(const i of p.field)await arena.tap({position:{x:positions[i][0]*box.width/360,y:positions[i][1]*box.height/450}});
  await page.getByRole('button',{name:p.line,exact:true}).tap();
  await page.getByRole('button',{name:'SET FIELD',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
});
