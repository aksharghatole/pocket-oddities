import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rooftop Runner');
  await page.getByRole('button',{name:'Play Pocket Rooftop Runner'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Rooftop Runner');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('choose the safe move across all ten rooftops',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const move of ['RUN','JUMP','SLIDE','RUN','SLIDE','JUMP','RUN','JUMP','SLIDE','RUN'])await press(page,move);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('10');
  expect(errors).toEqual([]);
});
test('three crashes end a delivery and restart the run',async({page})=>{
  await start(page);
  for(let n=0;n<3;n++)await press(page,'SLIDE');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
