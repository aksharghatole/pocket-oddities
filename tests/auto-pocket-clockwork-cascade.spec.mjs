import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-clockwork-cascade.js',import.meta.url),'utf8');
const puzzles=[
 {solution:[8,16,12]},
 {solution:[8,12,12]},
 {solution:[16,12,8]}
];
function boot(){
 let factory,metadata,buttons=[];
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
  controls(rows){buttons=rows??[];},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return {game,state,api,metadata,buttons};
}
function place(g,solution){
 const names={8:'small',12:'medium',16:'large'};
 solution.forEach((teeth,i)=>{g.game.action(names[teeth]);g.game.tap(114+i*66,180);});
 g.game.action('test');
}
test('registers the clockmaker and six accessible controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Clockwork Cascade');
 expect(g.buttons.map(b=>b[1])).toEqual(['small','medium','large','test','undo','restart']);
});
test('solves all three measured gear trains for a perfect score',()=>{
 const g=boot();for(const p of puzzles)place(g,p.solution);
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('requires all three shafts to be filled before testing',()=>{
 const g=boot();g.game.action('test');expect(g.state.misses).toBe(0);expect(g.state.round).toBe(0);
});
test('rejects a mismatched gear train and allows correction',()=>{
 const g=boot();place(g,[8,8,8]);expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
 g.game.action('large');g.game.tap(180,180);g.game.action('medium');g.game.tap(246,180);g.game.action('test');
 expect(g.state.round).toBe(1);
});
test('three jammed trains end the shift',()=>{
 const g=boot();for(let i=0;i<3;i++){g.game.action('small');g.game.tap(114,180);g.game.tap(180,180);g.game.tap(246,180);g.game.action('test');}
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('undo removes the last installed gear',()=>{
 const g=boot();g.game.action('medium');g.game.tap(114,180);g.game.action('undo');
 expect(g.state.gears).toEqual([null,null,null]);
});
test('restart clears installed gears, score, failures and timer',()=>{
 const g=boot();g.game.action('large');g.game.tap(114,180);g.game.action('restart');
 expect(g.state.round).toBe(0);expect(g.state.gears).toEqual([null,null,null]);
 expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished mechanism',()=>{const g=boot();g.game.update(121);expect(g.api.result.won).toBe(false);});
test('draw is safe before and after completing all mechanisms',()=>{
 const g=boot();g.game.draw();for(const p of puzzles)place(g,p.solution);g.game.draw();expect(g.api.result.won).toBe(true);
});
test('Android-sized touchscreen can assemble and test all three gear trains',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Clockwork Cascade');
 await page.getByRole('button',{name:'Play Pocket Clockwork Cascade',exact:true}).tap();
 const plans=[[8,16,12],[8,12,12],[16,12,8]],labels={8:'8 TOOTH',12:'12 TOOTH',16:'16 TOOTH'};
 for(const solution of plans){
  for(let i=0;i<3;i++){
   await page.getByRole('button',{name:labels[solution[i]]}).tap();
   const b=await page.locator('#arena').boundingBox();
   await page.locator('#arena').tap({position:{x:b.width*(114+i*66)/360,y:b.height*180/450}});
  }
  await page.getByRole('button',{name:'TEST TRAIN'}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
