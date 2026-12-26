import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Night Courier');
  await page.getByRole('button',{name:'Play Pocket Night Courier'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Night Courier');
}
test('Pocket Night Courier crosses eight skies by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const direction of ['RIGHT','LEFT','RIGHT','HOLD','LEFT','RIGHT','HOLD','LEFT'])await page.getByRole('button',{name:direction,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('40');
  expect(errors).toEqual([]);
});
test('Pocket Night Courier closes after three meteor hits and restarts',async({page})=>{
  await openGame(page);
  for(const direction of ['LEFT','RIGHT','HOLD','LEFT'])await page.getByRole('button',{name:direction,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});