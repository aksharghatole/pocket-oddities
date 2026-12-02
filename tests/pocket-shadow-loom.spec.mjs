import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shadow Loom');
  await page.getByRole('button',{name:'Play Pocket Shadow Loom'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Shadow Loom');
}
test('Pocket Shadow Loom weaves all three silhouettes by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const lamp of ['LAMP A','LAMP B','LAMP C','LAMP C'])await page.getByRole('button',{name:lamp,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('36');
  expect(errors).toEqual([]);
});
test('Pocket Shadow Loom runs out of stitches and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<6;i++)await page.getByRole('button',{name:'LAMP A',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});