import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tidepool Keeper');
  await page.getByRole('button',{name:'Play Pocket Tidepool Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tidepool Keeper');
}
test('Pocket Tidepool Keeper balances three habitats by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  const route=['LEFT VALVE','LEFT VALVE','RIGHT VALVE','RIGHT VALVE','RIGHT VALVE','RIGHT VALVE','RIGHT VALVE','RIGHT VALVE'];
  for(const valve of route)await page.getByRole('button',{name:valve,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('45');
  expect(errors).toEqual([]);
});
test('Pocket Tidepool Keeper runs out of tide turns and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<6;i++)await page.getByRole('button',{name:'RIGHT VALVE',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});