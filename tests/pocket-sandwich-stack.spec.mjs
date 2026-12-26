import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sandwich Stack');
  await page.getByRole('button',{name:'Play Pocket Sandwich Stack'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Sandwich Stack');
}
async function stackOrder(page,fillings){
  const controls=['BREAD',fillings[0],fillings[1]];
  for(const label of controls)await page.getByRole('button',{name:label,exact:true}).tap();
  await page.getByRole('button',{name:'SERVE'}).tap();
}
test('Pocket Sandwich Stack serves three recipes with touch controls',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  await stackOrder(page,['CHEESE','TOMATO']);
  await stackOrder(page,['LETTUCE','CHEESE']);
  await stackOrder(page,['TOMATO','LETTUCE']);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Sandwich Stack rejects wrong layers and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'LETTUCE',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});