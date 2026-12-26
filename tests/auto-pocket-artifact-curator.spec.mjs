import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-artifact-curator.js',import.meta.url),'utf8');
function create(){
 let metadata,factory;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={outcome:null};
 const api={state,colors:{yellow:'#ffe18d',mint:'#79efc4',white:'#f7f7ff',muted:'#9faecc',blue:'#91baff',pink:'#f3a5d0'},art:{base(){},R(){},T(){},panel(){}},controls(){},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result.outcome={won,message};}};
 const game=factory(api);game.init();return{game,state,result,metadata};
}
function tap(run,i){run.game.tap(72+106*i,230);}
function solve(run,pairs){for(const [a,b] of pairs){tap(run,a);tap(run,b);}run.game.action('check');}
test('Curator registers three clue-ordered galleries with a check control',()=>{
 const run=create();expect(run.metadata[0]).toBe('Pocket Artifact Curator');expect(run.metadata[1]).toBe('puzzle');
 expect(run.state.clues).toHaveLength(2);expect(run.state.order).not.toEqual(run.state.answer);
});
test('case swaps solve three distinct galleries and finish the run',()=>{
 const run=create();
 solve(run,[[0,1],[1,2]]);
 expect(run.state.round).toBe(1);expect(run.state.score).toBe(1);
 solve(run,[[0,2],[0,1]]);
 expect(run.state.round).toBe(2);
 solve(run,[[0,1],[1,2]]);
 expect(run.result.outcome?.won).toBe(true);
});
test('three incorrect checks end a run without awarding a point',()=>{
 const run=create();run.game.action('check');run.game.action('check');run.game.action('check');
 expect(run.state.mistakes).toBe(3);expect(run.state.score).toBe(0);expect(run.result.outcome?.won).toBe(false);
});
test('compact Android touch swaps cases and checks an exhibit order',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Artifact Curator');
 await page.getByRole('button',{name:'Play Pocket Artifact Curator',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Artifact Curator');
 const box=await page.locator('#arena').boundingBox();
 const touch=async(x,y)=>page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
 await touch(72,230);await touch(178,230);await touch(178,230);await touch(284,230);
 await page.getByRole('button',{name:'CHECK ORDER',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('1');
});
