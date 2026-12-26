import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Vane');
  await page.getByRole('button',{name:'Play Pocket Wind Vane'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Wind Vane');
}
async function turnAndCatch(page,count){
  for(let i=0;i<count;i++)await page.getByRole('button',{name:'TURN RIGHT'}).tap();
  await page.getByRole('button',{name:'CATCH GUST'}).tap();
}
test('Pocket Wind Vane catches three gusts with touch controls',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  await turnAndCatch(page,2);await turnAndCatch(page,4);await turnAndCatch(page,3);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Wind Vane loses after three misses and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'CATCH GUST'}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});