import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket After-Hours Lift');
  await page.getByRole('button',{name:'Play Pocket After-Hours Lift'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket After-Hours Lift');
}
test('Pocket After-Hours Lift delivers five passengers with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  const route=['UP','UP','DOWN','DOWN','UP','UP','DOWN','DOWN'];
  for(const direction of route)await page.getByRole('button',{name:direction,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('40');
  expect(errors).toEqual([]);
});
test('Pocket After-Hours Lift ends after three wrong turns and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'DOWN',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});