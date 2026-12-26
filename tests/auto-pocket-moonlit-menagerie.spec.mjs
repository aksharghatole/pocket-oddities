import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-moonlit-menagerie.js',import.meta.url),'utf8');
async function tapGame(page,x,y){
  const box=await page.locator('canvas').boundingBox();
  await page.locator('canvas').tap({position:{x:x*box.width/360,y:y*box.height/450}});
}
function create(){
  let metadata,factory,controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={},noop=()=>{};
  const api={state,art:{base:noop,R:noop,O:noop,T:noop,panel:noop},controls:value=>{controls=value;},beep:noop,addScore:value=>{state.score+=value;},finish:(won,message)=>{state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);game.init();return{game,state,result,metadata,controls};
}
test('registers a five-visitor habitat puzzle with touch controls',()=>{
  const run=create();expect(run.metadata[0]).toBe('Pocket Moonlit Menagerie');
  expect(run.state.slots).toHaveLength(5);expect(run.controls[0][0]).toBe('UNSELECT');
});
test('matching both habitat traits settles each visitor and wins',()=>{
  const run=create();
  for(const [guest,plot] of [[0,2],[1,3],[2,1],[3,4],[4,0]]){
    run.game.tap(60,90+guest*29);run.game.tap(40,260+plot*32);
  }
  expect(run.result.won).toBe(true);expect(run.state.score).toBe(50);
  expect(run.state.placed).toEqual([true,true,true,true,true]);
});
test('rejects mismatched plots, supports moving visitors back, and times out',()=>{
  const run=create();run.game.tap(60,90);run.game.tap(40,260);
  expect(run.state.slots[0]).toBeNull();expect(run.state.note).toContain('HOLLOW + MOSS');
  run.game.tap(60,90);run.game.tap(40,260+2*32);run.game.tap(40,260+2*32);
  expect(run.state.placed[0]).toBe(false);
  const timed=create();timed.game.update(70);expect(timed.result.won).toBe(false);
});
test('Android touch flow finds every habitat and restarts',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Moonlit Menagerie');
  await page.getByRole('button',{name:'Play Pocket Moonlit Menagerie',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Moonlit Menagerie');
  for(const [visitor,plot] of [[0,2],[1,3],[2,1],[3,4],[4,0]]){
    await tapGame(page,70,105+visitor*27);
    await tapGame(page,50,278+plot*30);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('50');
  await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
});
