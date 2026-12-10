import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-origami-fourfold.js',import.meta.url),'utf8');
function createGame(){
  let metadata,factory;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={outcome:null};
  const api={state,colors:{yellow:'#ffe18d',mint:'#79efc4',white:'#f7f7ff',muted:'#9faecc',blue:'#91baff',pink:'#f3a5d0'},art:{base(){},R(){},T(){},panel(){}},beep(){},finish(won,message){state.ended=true;result.outcome={won,message};}};
  const game=factory(api);game.init();return{game,state,result,metadata};
}
test('Origami Fourfold registers a fresh two-crease puzzle',()=>{
 const run=createGame();
 expect(run.metadata[0]).toBe('Pocket Origami Fourfold');
 expect(run.metadata[1]).toBe('puzzle');
 expect(run.state.paper).toHaveLength(4);
});
test('either crease order reveals the exact target and records a win',()=>{
 for(const order of [[100,260],[260,100]]){
  const run=createGame();
  for(const x of order)run.game.tap(x,360);
  expect(JSON.parse(JSON.stringify(run.state.paper))).toEqual([[15,0],[0,0]]);
  expect(run.result.outcome?.won).toBe(true);
 }
});
test('a crease cannot be folded twice to fake the second axis',()=>{
 const run=createGame();run.game.tap(100,360);run.game.tap(100,360);
 expect(run.state.foldV).toBe(true);
 expect(run.state.foldH).toBe(false);
 expect(run.result.outcome).toBeNull();
});
test('compact Android touch can complete both folds',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Origami Fourfold');
 await page.getByRole('button',{name:'Play Pocket Origami Fourfold',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Origami Fourfold');
 const box=await page.locator('#arena').boundingBox();
 await page.touchscreen.tap(box.x+box.width*(100/360),box.y+box.height*(360/450));
 await page.touchscreen.tap(box.x+box.width*(260/360),box.y+box.height*(360/450));
 await expect(page.locator('#arena')).toBeVisible();
});
