import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Exact Change');
  await page.getByRole('button',{name:'Play Pocket Exact Change'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Exact Change');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('make six exact fares with one-thumb coin controls',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const coins of [[5,2],[5,2,2],[5,1],[5,5,1],[5,2,1],[5,5]]){
    for(const coin of coins)await press(page,'+'+coin);
    await press(page,'PAY');
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('three incorrect fares close the stall and allow a fresh round',async({page})=>{
  await start(page);
  for(let n=0;n<3;n++)await press(page,'PAY');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
