import {test,expect} from '@playwright/test';

async function openKeeper(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Focus Keeper');
  await page.getByRole('button',{name:'Play Pocket Focus Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Focus Keeper');
}

test('Pocket Focus Keeper balances all three needs on mobile',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openKeeper(page);
  for(const action of ['Stretch','Snack','Write notes','Stretch','Snack','Write notes','Stretch','Snack']){
    await page.getByRole('button',{name:action,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight blocks balanced');
  expect(errors).toEqual([]);
});

test('Pocket Focus Keeper fails when two needs are neglected and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openKeeper(page);
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'Stretch',exact:true}).tap();
  await expect(page.locator('#overlay-message')).toContainText('A need reached zero');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
