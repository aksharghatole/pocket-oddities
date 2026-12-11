import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-flipbook-flight.js',import.meta.url),'utf8');
function create(){
  let metadata, factory, controls;
  const window={PocketOddities:{register:(value,build)=>{metadata=value;factory=build;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0}, result={};
  const noop=()=>{};
  const api={state,colors:{white:'#fff',mint:'#0f0',blue:'#00f',pink:'#f00',yellow:'#ff0',muted:'#aaa'},art:{base:noop,R:noop,O:noop,L:noop,T:noop,panel:noop},controls(value){controls=value;},beep:noop,addScore(amount=1){state.score+=amount;},finish(won,message){state.ended=true;result.won=won;result.message=message;}};
  const game=factory(api);
  game.init();
  return{game,state,result,metadata,controls};
}
function setKeys(run, target){
  const pages=[54,180,306];
  for(let i=0;i<3;i++){
    run.game.tap(pages[i],200);
    while(run.state.keys[i]!==target[i])run.game.action(run.state.keys[i]>target[i]?'up':'down');
  }
}
function preview(run){run.game.action('play');run.game.update(1.21);}

test('registers the keyframe flight and Android controls',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Flipbook Flight');
  expect(run.controls.map(button=>button[0])).toEqual(['UP','DOWN','PLAY FLIPBOOK']);
  expect(run.state).toMatchObject({round:0,misses:0,keys:[2,2,2]});
});
test('three interpolated flights earn a win',()=>{
  const run=create();
  const keyframes=[[1,3,1],[3,1,3],[1,3,4]];
  for(const keys of keyframes){setKeys(run,keys);preview(run);}
  expect(run.state).toMatchObject({round:3,misses:0,score:90});
  expect(run.result).toMatchObject({won:true});
});
test('a clipped preview can be corrected; three clips end the flight',()=>{
  const run=create();
  preview(run);
  expect(run.state.misses).toBe(1);
  setKeys(run,[1,3,1]);preview(run);
  expect(run.state.round).toBe(1);
  const fail=create();
  for(let i=0;i<3;i++)preview(fail);
  expect(fail.result.won).toBe(false);
});
test('touch selects a keyframe and timeout closes the flight',()=>{
  const run=create();
  run.game.tap(180,200);
  run.game.action('up');
  expect(run.state).toMatchObject({selected:1,keys:[2,1,2]});
  run.game.timeout();
  expect(run.result.won).toBe(false);
  expect(run.result.message).toContain('window closed');
});

test('Android touch controls edit keyframes, play three flights, and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Flipbook Flight');
  await page.getByRole('button',{name:'Play Pocket Flipbook Flight',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Flipbook Flight');
  const canvas=page.locator('canvas');
  const targets=[[1,3,1],[3,1,3],[1,3,4]];
  const lane=2;
  for(const target of targets){
    for(let key=0;key<3;key++){
      const x=[54,180,306][key];
      const box=await canvas.boundingBox();
      await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*200/450);
      for(let step=lane;step!==target[key];step+=target[key]>lane?1:-1){
        await page.getByRole('button',{name:target[key]<lane?'UP':'DOWN',exact:true}).tap();
      }
    }
    await page.getByRole('button',{name:'PLAY FLIPBOOK',exact:true}).tap();
    await page.waitForTimeout(1300);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('90');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
