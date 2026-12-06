import {test,expect} from '@playwright/test';

async function openLock(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tumbler Code');
  await page.getByRole('button',{name:'Play Pocket Tumbler Code'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tumbler Code');
}

test('Pocket Tumbler Code cracks the three-wheel lock with touch controls',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openLock(page);
  await page.getByRole('button',{name:'TURN LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'TURN LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'TURN RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'TURN RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'TURN RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'CHECK CODE',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('cracked the code');
  expect(errors).toEqual([]);
});

test('Pocket Tumbler Code uses its six-guess limit and restarts',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openLock(page);
  for(let guess=0;guess<6;guess++){
    await page.getByRole('button',{name:'CHECK CODE',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Six guesses used');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
