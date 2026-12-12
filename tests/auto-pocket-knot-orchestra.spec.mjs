import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-knot-orchestra.js',import.meta.url),'utf8');
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,T:noop,L:noop,panel:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
test('registers a six-peg untangling puzzle with a cancel control',()=>{
  const run=create();expect(run.metadata[0]).toBe('Pocket Knot Orchestra');
  expect(run.state.order).toHaveLength(6);expect(run.state.crossings).toBeGreaterThan(0);
  expect(run.controls[0][1]).toBe('cancel');
});
test('three peg swaps untangle the strings, match the encore, and score the win',()=>{
  const run=create();
  const swaps=[[1,3],[2,3],[3,4]],pegs=[[180,126],[276,182],[276,298],[180,354],[84,298],[84,182]];
  for(const [index,[a,b]] of swaps.entries()){
    run.game.tap(...pegs[a]);run.game.tap(...pegs[b]);
    if(index===0){expect(run.state.crossings).toBe(0);expect(run.state.ended).toBe(false);expect(run.state.note).toContain('encore order');}
  }
  expect(run.state.crossings).toBe(0);expect(run.state.order).toEqual([0,3,1,4,2,5]);expect(run.result.won).toBe(true);expect(run.state.score).toBeGreaterThan(0);
});
test('cancel, swap limit, and timer have clear outcomes',()=>{
  const run=create();run.game.tap(180,126);run.game.action('cancel');expect(run.state.selected).toBeNull();
  for(let i=0;i<7;i++){run.game.tap(180,126);run.game.tap(276,182);}
  expect(run.result.won).toBe(false);
  const timed=create();timed.game.update(60);expect(timed.result.won).toBe(false);
});
test('Android touch flow swaps pegs and wins',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Knot Orchestra');
  await page.getByRole('button',{name:'Play Pocket Knot Orchestra',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Knot Orchestra');
  const canvas=page.locator('canvas'),box=await canvas.boundingBox();
  const tapPeg=async(x,y)=>canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
  for(const [a,b] of [[1,3],[2,3],[3,4]]){await tapPeg(...[[180,126],[276,182],[276,298],[180,354],[84,298],[84,182]][a]);await tapPeg(...[[180,126],[276,182],[276,298],[180,354],[84,298],[84,182]][b]);}
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
});
