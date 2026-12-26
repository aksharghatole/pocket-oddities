import {test,expect} from '@playwright/test';

const tips=[[104,181],[73,250],[112,317],[256,181],[287,250],[248,317]];
const cuts=[[1,3,5],[0,2,4],[0,3,4]];

async function play(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bonsai Shaper');
  await page.getByRole('button',{name:'Play Pocket Bonsai Shaper'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Bonsai Shaper');
}

async function tapTip(page,index) {
  const canvas=page.locator('canvas').last();
  const box=await canvas.boundingBox();
  const [x,y]=tips[index];
  await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
}

async function completeAll(page) {
  for(let tree=0;tree<3;tree++){
    for(const index of cuts[tree]) await tapTip(page,index);
    await page.getByRole('button',{name:'CHECK SHAPE'}).tap();
  }
}

test('three bonsai silhouettes can be shaped with real compact Android taps',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:320,height:720});
  await play(page);
  await completeAll(page);
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-overlay')).toContainText('All three bonsai');
  expect(errors).toEqual([]);
});

test('reset cuts and restart restore a clean first tree',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await play(page);
  await tapTip(page,0);
  await page.getByRole('button',{name:'RESET CUTS'}).tap();
  await tapTip(page,1);
  await page.getByRole('button',{name:'RESTART WORKSHOP'}).tap();
  await completeAll(page);
  await expect(page.locator('#game-overlay')).toContainText('All three bonsai');
});

test('three wrong silhouettes end the workshop',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:320,height:720});
  await play(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'CHECK SHAPE'}).tap();
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-overlay')).toContainText('Three incorrect silhouettes');
  expect(errors).toEqual([]);
});
