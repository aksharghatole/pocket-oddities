import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bellkeeper');
  await page.getByRole('button',{name:'Play Pocket Bellkeeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Bellkeeper');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('match all eight chimes and finish the lantern watch',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const bell of ['MID HIGH','LOW','HIGH','MID LOW','MID LOW','MID HIGH','LOW','HIGH'])await press(page,bell);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('8');
  expect(errors).toEqual([]);
});
test('three wrong bells end the watch and restart',async({page})=>{
  await start(page);
  for(let miss=0;miss<3;miss++)await press(page,'LOW');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
