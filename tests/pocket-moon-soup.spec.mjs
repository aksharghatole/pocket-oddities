import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Moon Soup');
  await page.getByRole('button',{name:'Play Pocket Moon Soup'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Moon Soup');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('cook each moon order in its requested sequence',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const ingredient of ['CLOUD','ROOT','STAR','STAR','STAR','CLOUD','ROOT','CLOUD','ROOT','STAR','ROOT','CLOUD','CLOUD','STAR','ROOT'])await press(page,ingredient);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('15');
  expect(errors).toEqual([]);
});
test('three spoiled bowls end service and restart',async({page})=>{
  await start(page);
  for(let n=0;n<3;n++)await press(page,'STAR');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
