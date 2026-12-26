import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gutterball');
  await page.getByRole('button',{name:'Play Pocket Gutterball'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Gutterball');
}
async function roll(page,lane){
  await page.getByRole('button',{name:['AIM LEFT','AIM CENTER','AIM RIGHT'][lane]}).tap();
  await page.getByRole('button',{name:'ROLL'}).tap();
}
test('Pocket Gutterball wins three frames through mobile lane controls',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const lane of [0,2,1])await roll(page,lane);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('9');
  expect(errors).toEqual([]);
});
test('Pocket Gutterball scores a close miss and restart resets the game',async({page})=>{
  await openGame(page);
  for(const lane of [1,2,1])await roll(page,lane);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('8');
  await page.getByRole('button',{name:'Play again'}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
