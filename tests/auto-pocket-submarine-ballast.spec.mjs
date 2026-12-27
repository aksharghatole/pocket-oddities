import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-submarine-ballast.js',import.meta.url),'utf8');
const solutions=[[3,1,2],[2,3,3],[4,2,2]];
function setup(){
 let metadata,factory;
 const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),
  controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{metadata,state,result,game,buttons};
}
function dive(g,values){
 const names=['bow','mid','stern'];
 for(let i=0;i<values.length;i++)for(let n=0;n<values[i];n++)g.game.action('fill-'+names[i]);
 g.game.action('dive');
}
test('registers a strategy game with accessible ballast controls',()=>{
 const g=setup();
 expect(g.metadata.slice(0,2)).toEqual(['Pocket Submarine Ballast','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['fill-bow','drain-bow','fill-mid','drain-mid','fill-stern','drain-stern','empty','dive','restart']);
 expect(g.state.remaining).toBe(120);
});
test('balances depth and trim across all three dives for 60 points',()=>{
 const g=setup();for(const solution of solutions)dive(g,solution);
 expect(g.result.value?.won).toBe(true);expect(g.state.mission).toBe(3);expect(g.state.score).toBe(60);
});
test('rejects incorrect depth or trim but permits correction',()=>{
 const g=setup();dive(g,[2,2,2]);expect(g.state.failures).toBe(1);expect(g.state.mission).toBe(0);
 g.game.action('empty');dive(g,solutions[0]);expect(g.state.mission).toBe(1);
});
test('enforces the four-unit capacity and empty-tank floor',()=>{
 const g=setup();for(let i=0;i<6;i++)g.game.action('fill-bow');
 expect(g.state.water[0]).toBe(4);g.game.action('drain-mid');expect(g.state.water[1]).toBe(0);
});
test('three rejected dives end the shift',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('dive');
 expect(g.result.value?.won).toBe(false);expect(g.state.failures).toBe(3);
});
test('empty tanks resets the current configuration without clearing faults',()=>{
 const g=setup();g.game.action('fill-bow');g.game.action('dive');g.game.action('empty');
 expect(g.state.water).toEqual([0,0,0]);expect(g.state.failures).toBe(1);
});
test('restart resets score, mission, failures and timer',()=>{
 const g=setup();dive(g,solutions[0]);g.game.action('restart');
 expect(g.state.mission).toBe(0);expect(g.state.score).toBe(0);expect(g.state.failures).toBe(0);
 expect(g.state.water).toEqual([0,0,0]);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished research schedule',()=>{
 const g=setup();g.game.update(121);expect(g.result.value?.won).toBe(false);
});
test('compact Android touchscreen completes all three dives using real taps',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Submarine Ballast');
 await page.getByRole('button',{name:'Play Pocket Submarine Ballast',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Submarine Ballast');
 const controls=['FILL BOW','FILL MID','FILL STERN'];
 for(const solution of solutions){
  for(let i=0;i<solution.length;i++)for(let n=0;n<solution[i];n++)await page.getByRole('button',{name:controls[i],exact:true}).tap();
  await page.getByRole('button',{name:'TEST DIVE',exact:true}).tap();
 }
 await expect(page.locator('#game-title')).toHaveText('Pocket Submarine Ballast');
});
