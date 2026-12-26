import {test,expect} from '@playwright/test';

async function openMill(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rumor Mill');
  await page.getByRole('button',{name:'Play Pocket Rumor Mill'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Rumor Mill');
}

test('Pocket Rumor Mill keeps all three source notes true on mobile',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openMill(page);
  for(const answer of ['C','A','C'])await page.getByRole('button',{name:answer,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three true stories made it through town');
  expect(errors).toEqual([]);
});

test('Pocket Rumor Mill closes after three false copies and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openMill(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'A',exact:true}).tap();
  await expect(page.locator('#overlay-message')).toContainText('Three rumors slipped through');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
