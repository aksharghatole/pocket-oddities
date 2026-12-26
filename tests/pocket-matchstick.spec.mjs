import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Matchstick Mechanic');
  await page.getByRole('button',{name:'Play Pocket Matchstick Mechanic'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Matchstick Mechanic');
}
async function part(page,name){await page.getByRole('button',{name}).tap();}
test('Pocket Matchstick Mechanic repairs three equations by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const name of ['ANSWER','ANSWER','SIGN'])await part(page,name);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Matchstick Mechanic lets a player recover from a wrong removal and restart',async({page})=>{
  await openGame(page);
  await part(page,'LEFT NUMBER');
  await expect(page.locator('#score')).toHaveText('0');
  await part(page,'ANSWER');await part(page,'ANSWER');await part(page,'SIGN');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Play again'}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
