import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Moon Mailroom');
  await page.getByRole('button',{name:'Play Pocket Moon Mailroom'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Moon Mailroom');
}
test('Pocket Moon Mailroom delivers all eight parcels by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  const route=['SUN','HEART','RAIN','SUN','RAIN','HEART','HEART','SUN'];
  for(const slot of route)await page.getByRole('button',{name:slot,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('40');
  expect(errors).toEqual([]);
});
test('Pocket Moon Mailroom closes after three wrong windows and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'RAIN',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});