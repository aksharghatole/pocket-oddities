import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-seismic-scout.js',import.meta.url),'utf8');
function create(){
  let metadata,factory;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={outcome:null};
  const api={state,colors:{mint:'#79efc4'},art:{base(){},R(){},O(){},L(){},T(){},panel(){}},
    controls(){},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result.outcome={won,message};}};
  const game=factory(api);game.init();return {game,state,result,metadata};
}
function locate(game,x,y){game.tap(68+x*56,166+y*48);game.action('mark');}

test('registers Seismic Scout with three distance-array challenges',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Seismic Scout');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('all three readings');
});
test('triangulates all three training tremors for 60 points',()=>{
  const run=create();
  locate(run.game,1,2);
  locate(run.game,3,1);
  locate(run.game,2,3);
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});
test('three incorrect epicenters end the field exercise',()=>{
  const run=create();
  locate(run.game,0,4);
  locate(run.game,0,4);
  locate(run.game,0,4);
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});
test('clear removes a selected cell and empty marks cannot be submitted',()=>{
  const run=create();
  run.game.tap(124,262);
  run.game.action('clear');
  run.game.action('mark');
  expect(run.state.selected).toBeNull();
  expect(run.state.misses).toBe(0);
});
test('outside taps are ignored and restart resets all progress',()=>{
  const run=create();
  run.game.tap(10,10);
  expect(run.state.selected).toBeNull();
  locate(run.game,1,2);
  run.game.action('restart');
  expect(run.state.round).toBe(0);
  expect(run.state.score).toBe(0);
  expect(run.state.misses).toBe(0);
  expect(run.state.ended).toBe(false);
});
test('timeout ends an unfinished exercise',()=>{
  const run=create();
  run.game.update(110);
  expect(run.result.outcome?.won).toBe(false);
});
test('320px Android touchscreen can triangulate all three arrays',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seismic Scout');
  await page.getByRole('button',{name:'Play Pocket Seismic Scout',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Seismic Scout');
  const canvas=page.locator('#arena');
  for(const [x,y] of [[1,2],[3,1],[2,3]]){
    // The action button may scroll the page; recalculate the canvas viewport
    // position before every touch rather than reusing stale coordinates.
    await canvas.scrollIntoViewIfNeeded();
    const bounds=await canvas.boundingBox();
    await page.touchscreen.tap(bounds.x+bounds.width*((68+x*56)/360),bounds.y+bounds.height*((166+y*48)/450));
    await page.getByRole('button',{name:'MARK EPICENTER',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});