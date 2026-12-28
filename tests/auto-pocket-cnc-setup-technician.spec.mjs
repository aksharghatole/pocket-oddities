import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cnc-setup-technician.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata;
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null};
  const api={state,colors:{},helpers:{},art:{base(){},R(){},O(){},S(){},T(){}},controls(){},addScore(value=1){state.score+=value;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  return {game:factory(api),state,result,metadata};
}
const centers=[[65,260],[180,260],[295,260]];
function choose(run,index){run.game.tap(centers[index][0],centers[index][1]);}

test('CNC Setup Technician registers and initializes a timed three-job shift',()=>{
  const r=createGame();r.game.init();
  expect(r.metadata[0]).toBe('Pocket CNC Setup Technician');
  expect(r.state.t).toBe(120);expect(r.state.job).toBe(0);expect(r.state.mistakes).toBe(0);
});
test('CNC Setup Technician accepts the safe preset for each material and awards 60 points',()=>{
  const r=createGame();r.game.init();
  choose(r,1);expect(r.state.job).toBe(1);
  choose(r,2);expect(r.state.job).toBe(2);
  choose(r,0);expect(r.result.outcome?.won).toBe(true);expect(r.state.score).toBe(60);
});
test('CNC Setup Technician rejects unsafe presets and ends after three mistakes',()=>{
  const r=createGame();r.game.init();
  // Stay on the aluminum job: option 0, option 2, then option 0 are all unsafe.
  choose(r,0);choose(r,2);choose(r,0);
  expect(r.state.mistakes).toBe(3);expect(r.result.outcome?.won).toBe(false);
});
test('CNC Setup Technician ignores taps outside the preset cards and after completion',()=>{
  const r=createGame();r.game.init();
  r.game.tap(180,150);expect(r.state.job).toBe(0);expect(r.state.mistakes).toBe(0);
  choose(r,1);choose(r,2);choose(r,0);const score=r.state.score;
  choose(r,0);expect(r.state.score).toBe(score);
});
test('CNC Setup Technician supports a complete 320px Android touchscreen playthrough',async ({page})=>{
  await page.setViewportSize({width:320,height:720});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket CNC Setup Technician',exact:true}).tap();
  const canvas=page.locator('canvas').first();await expect(canvas).toBeVisible();
  const tap=async(x,y)=>{
    await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();expect(box).not.toBeNull();
    await page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
  };
  await tap(180,260);await tap(295,260);await tap(65,260);
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-message')).toContainText('All three machine setups');
});
