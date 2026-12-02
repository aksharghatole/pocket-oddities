import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pebble Slide');
  await page.getByRole('button',{name:'Play Pocket Pebble Slide'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pebble Slide');
}
test('Pocket Pebble Slide reaches the marker with four touch tilts',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const direction of ['RIGHT','DOWN','RIGHT','DOWN'])await page.getByRole('button',{name:direction,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
test('Pocket Pebble Slide counts blocked tilts and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<6;i++)await page.getByRole('button',{name:'LEFT',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});