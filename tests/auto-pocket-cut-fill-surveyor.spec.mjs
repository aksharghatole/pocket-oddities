import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cut-fill-surveyor.js',import.meta.url),'utf8');
const cells=[[100,190],[260,190],[100,320],[260,320]];

function createGame(){
  let factory,metadata;
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null};
  const api={
    state,colors:{},helpers:{},
    art:{base(){},R(){},O(){},S(){},T(){}},
    controls(){},addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}
  };
  const game=factory(api);
  return {game,state,result,metadata};
}
function tapCell(run,index){run.game.tap(cells[index][0],cells[index][1]);}
function transfer(run,from,to){tapCell(run,from);tapCell(run,to);}

test('Cut-and-Fill registers and levels all three sites with correct soil transfers',()=>{
  const run=createGame();run.game.init();
  expect(run.metadata[0]).toBe('Pocket Cut-and-Fill Surveyor');
  expect(run.state.t).toBe(120);
  expect(Array.from(run.state.levels)).toEqual([4,1,3,0]);
  transfer(run,0,3);transfer(run,0,3);transfer(run,2,1);
  expect(Array.from(run.state.levels)).toEqual([5,1,1,1]);
  expect(run.state.stage).toBe(1);
  transfer(run,0,1);transfer(run,0,2);transfer(run,0,3);
  expect(Array.from(run.state.levels)).toEqual([4,4,0,0]);
  expect(run.state.stage).toBe(2);
  transfer(run,0,2);transfer(run,0,2);transfer(run,1,3);transfer(run,1,3);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBe(60);expect(run.state.moves).toBe(10);
});

test('Cut-and-Fill rejects bad sources and destinations and ends after three mistakes',()=>{
  const run=createGame();run.game.init();
  tapCell(run,1);expect(run.state.mistakes).toBe(1);
  tapCell(run,0);tapCell(run,2);expect(run.state.mistakes).toBe(2);
  tapCell(run,1);expect(run.state.mistakes).toBe(3);
  expect(run.result.outcome?.won).toBe(false);expect(run.state.complete).toBe(true);
});

test('Cut-and-Fill lets a selected source be cancelled without changing the grade',()=>{
  const run=createGame();run.game.init();
  tapCell(run,0);tapCell(run,0);
  expect(run.state.selected).toBe(-1);
  expect(Array.from(run.state.levels)).toEqual([4,1,3,0]);
  expect(run.state.mistakes).toBe(0);
});

test('Cut-and-Fill supports a complete 320px touch playthrough',async ({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Cut-and-Fill Surveyor',exact:true}).tap();
  const canvas=page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  const touch=async (x,y)=>{
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    const box=await canvas.boundingBox();
    expect(box).not.toBeNull();
    await page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
    await page.waitForTimeout(650);
  };
  const move=async (a,b)=>{await touch(cells[a][0],cells[a][1]);await touch(cells[b][0],cells[b][1]);};
  await move(0,3);await move(0,3);await move(2,1);
  await move(0,1);await move(0,2);await move(0,3);
  await move(0,2);await move(0,2);await move(1,3);await move(1,3);
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-message')).toContainText('All three sites are level');
});
