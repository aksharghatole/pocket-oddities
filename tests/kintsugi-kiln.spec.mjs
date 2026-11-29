import {test,expect} from '@playwright/test';

test('Kintsugi Kiln mends all six bowls with touchscreen controls',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Kintsugi Kiln');
  await page.getByRole('button',{name:'Play Kintsugi Kiln'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Kintsugi Kiln');

  const turns=[5,4,3,4,4,5];
  for(const count of turns){
    for(let i=0;i<count;i++)await page.getByRole('button',{name:'↻'}).tap();
    await page.getByRole('button',{name:'MEND'}).tap();
  }

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Six keepsakes');
  expect(errors).toEqual([]);
});
