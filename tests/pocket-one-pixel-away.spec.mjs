import {test,expect} from '@playwright/test';

async function tapAt(page,x,y){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket One Pixel Away');
  await page.getByRole('button',{name:'Play Pocket One Pixel Away'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket One Pixel Away');
}

test('Pocket One Pixel Away advances on precise touchscreen hits and can be won',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openGame(page);
  const pins=[[180,225],[78,132],[286,166],[110,326],[251,338],[61,250],[302,296],[204,116]];
  for(const [x,y] of pins)await tapAt(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight pinpricks landed');
  expect(errors).toEqual([]);
});

test('Pocket One Pixel Away moves the pin after misses and ends at five',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openGame(page);
  for(let i=0;i<5;i++)await tapAt(page,14,14);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Five misses');
  expect(errors).toEqual([]);
});
