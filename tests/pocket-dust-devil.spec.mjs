import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Dust Devil');
  await page.getByRole('button',{name:'Play Pocket Dust Devil'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Dust Devil');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('sweep every leaf pile using the displayed gust direction',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const wind of ['EAST WIND','SOUTH WIND','WEST WIND','NORTH WIND','WEST WIND','EAST WIND'])await press(page,wind);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('12');
  expect(errors).toEqual([]);
});
test('three wrong gusts end the tidy-up and restart',async({page})=>{
  await start(page);
  for(let miss=0;miss<3;miss++)await press(page,'NORTH WIND');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
