import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Soot Sprites');
  await page.getByRole('button',{name:'Play Pocket Soot Sprites'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Soot Sprites');
}
test('Pocket Soot Sprites lets a thumb catch all eight moonlit visitors',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const lane of [2,0,3,1,0,2,1,3])await page.getByRole('button',{name:`CHIMNEY ${lane+1}`,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('40');
  expect(errors).toEqual([]);
});
test('three missed sprites end the sweep and the round can restart',async({page})=>{
  await start(page);
  for(const lane of [0,3,1])await page.getByRole('button',{name:`CHIMNEY ${lane+1}`,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
