import {test,expect} from '@playwright/test';

async function openBureau(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Apology Bureau');
  await page.getByRole('button',{name:'Play Pocket Apology Bureau'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Apology Bureau');
}

test('Pocket Apology Bureau resolves surreal complaints with mobile choices',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openBureau(page);
  for(const reply of ['A · Own the problem','C · Redirect kindly','B · Make it personal']){
    await page.getByRole('button',{name:reply}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three callers heard a real apology');
  expect(errors).toEqual([]);
});

test('Pocket Apology Bureau loses patience after three poor replies and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openBureau(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'B · Make it personal'}).tap();
  await expect(page.locator('#overlay-message')).toContainText('Three replies missed the mark');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
