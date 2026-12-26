import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Teacup');
  await page.getByRole('button',{name:'Play Pocket Teacup'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Teacup');
}
async function pourAndServe(page,ml){
  for(let i=0;i<ml/5;i++)await page.getByRole('button',{name:'POUR +5 ML'}).tap();
  await page.getByRole('button',{name:'SERVE'}).tap();
}
test('Pocket Teacup completes three measured pours by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  await pourAndServe(page,35);await pourAndServe(page,55);await pourAndServe(page,45);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Teacup lets you empty an over-poured cup and restart',async({page})=>{
  await openGame(page);
  await pourAndServe(page,40);
  await expect(page.locator('#score')).toHaveText('0');
  await page.getByRole('button',{name:'EMPTY CUP'}).tap();
  await pourAndServe(page,35);await pourAndServe(page,55);await pourAndServe(page,45);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});