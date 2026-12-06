import {test,expect} from '@playwright/test';

async function openCourier(page){
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Timezone Courier');
  await page.getByRole('button',{name:'Play Pocket Timezone Courier'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Timezone Courier');
}
async function touchCard(page,index){
  const box=await page.locator('#arena').boundingBox();
  expect(box).not.toBeNull();
  const x=index%2?264:104,y=index<2?200:320;
  await page.locator('#arena').tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

test('Pocket Timezone Courier dispatches all three rounds in UTC order by touch',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openCourier(page);
  for(const [a,b,c,d] of [[2,1,3,0],[1,3,0,2],[0,1,2,3]]){
    for(const card of [a,b,c,d])await touchCard(page,card);
  }
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All twelve messages');
  await expect(page.locator('#score')).toHaveText('120');
  expect(errors).toEqual([]);
});

test('Pocket Timezone Courier rejects out-of-order dispatches and restarts',async({page})=>{
  await openCourier(page);
  for(let i=0;i<3;i++)await touchCard(page,0); // Delhi is not first in UTC order
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three messages left out of sequence');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
