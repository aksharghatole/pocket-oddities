import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Prism Lab');
  await page.getByRole('button',{name:'Play Pocket Prism Lab'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Prism Lab');
}
async function mix(page,channels){
  for(const channel of channels)await page.getByRole('button',{name:channel,exact:true}).tap();
  await page.getByRole('button',{name:'CAST COLOR'}).tap();
}
test('Pocket Prism Lab recreates three light samples with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  await mix(page,['RED','GREEN']);await mix(page,['GREEN','BLUE']);await mix(page,['RED','BLUE']);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Prism Lab fails after three wrong mixes and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'CAST COLOR'}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});