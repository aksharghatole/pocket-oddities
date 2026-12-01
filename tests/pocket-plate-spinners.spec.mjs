import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Plate Spinners');
  await page.getByRole('button',{name:'Play Pocket Plate Spinners'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Plate Spinners');
}
async function tapPlate(page,name){await page.getByRole('button',{name}).tap();}
test('Pocket Plate Spinners balances all three plates for twelve beats',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(let i=0;i<4;i++)for(const name of ['LEFT PLATE','MIDDLE PLATE','RIGHT PLATE'])await tapPlate(page,name);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('12');
  expect(errors).toEqual([]);
});
test('Pocket Plate Spinners ends on a neglected plate and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<4;i++)await tapPlate(page,'LEFT PLATE');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.getByRole('button',{name:'Play again'}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
