import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ragebait Run');
  await page.getByRole('button',{name:'Play Pocket Ragebait Run'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Ragebait Run');
}
test('ignore the lying signs and clear all eight gaps with touch controls',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const move of ['SHORT','LONG','MID','SHORT','MID','LONG','SHORT','MID']){
    await page.getByRole('button',{name:move,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight gaps cleared');
  await expect(page.locator('#best')).toHaveText('140');
  expect(errors).toEqual([]);
});
test('a wrong jump costs a fall, retries the same gap, and three falls end the run',async({page})=>{
  await start(page);
  await page.getByRole('button',{name:'MID',exact:true}).tap();
  await page.getByRole('button',{name:'LONG',exact:true}).tap();
  await page.getByRole('button',{name:'MID',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three falls');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  await page.getByRole('button',{name:'SHORT',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
