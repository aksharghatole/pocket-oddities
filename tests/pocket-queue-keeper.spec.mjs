import {test,expect} from '@playwright/test';

async function openKeeper(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Queue Keeper');
  await page.getByRole('button',{name:'Play Pocket Queue Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Queue Keeper');
}

test('Pocket Queue Keeper clears the eight-person rush with touch controls',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openKeeper(page);
  for(const lane of ['NORTH','EAST','SOUTH','NORTH','SOUTH','EAST','NORTH','EAST']){
    await page.getByRole('button',{name:'SERVE '+lane,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight visitors served');
  expect(errors).toEqual([]);
});

test('Pocket Queue Keeper ends on an overflowing queue and can restart',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openKeeper(page);
  for(let i=0;i<8;i++)await page.getByRole('button',{name:'SERVE NORTH',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('EAST window overflowed');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  await expect(page.locator('#game-title')).toHaveText('Pocket Queue Keeper');
  expect(errors).toEqual([]);
});
