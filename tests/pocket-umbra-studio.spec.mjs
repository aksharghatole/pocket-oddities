import {test,expect} from '@playwright/test';

async function openStudio(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Umbra Studio');
  await page.getByRole('button',{name:'Play Pocket Umbra Studio'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Umbra Studio');
}

async function tapCell(page,index){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  const x=(96+(index%3)*76)*box.width/360;
  const y=(291+Math.floor(index/3)*38)*box.height/450;
  await canvas.tap({position:{x,y}});
}

test('Pocket Umbra Studio rebuilds all three shadows with touch',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openStudio(page);
  for(const pattern of [[0,2,4,6],[1,3,5,7],[0,4,5,8]]){
    for(const cell of pattern)await tapCell(page,cell);
    await page.getByRole('button',{name:'CHECK QUILT'}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three shadows stitched true');
  expect(errors).toEqual([]);
});

test('Pocket Umbra Studio closes after three wrong quilts and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openStudio(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'CHECK QUILT'}).tap();
  await expect(page.locator('#overlay-message')).toContainText('Three quilts missed their shadows');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
