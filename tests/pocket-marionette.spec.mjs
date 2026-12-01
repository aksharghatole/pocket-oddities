import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Marionette');
  await page.getByRole('button',{name:'Play Pocket Marionette'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Marionette');
}
async function setPose(page,left,right,legs){
  for(let i=0;i<left;i++)await page.getByRole('button',{name:'LEFT ARM'}).tap();
  for(let i=0;i<right;i++)await page.getByRole('button',{name:'RIGHT ARM'}).tap();
  for(let i=0;i<legs;i++)await page.getByRole('button',{name:'LEGS'}).tap();
  await page.getByRole('button',{name:'PERFORM POSE'}).tap();
}
test('Pocket Marionette matches three shadows with touch controls',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const pose of [[1,2,3],[3,1,2],[2,3,1]])await setPose(page,...pose);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Marionette recovers from a wrong pose and restarts',async({page})=>{
  await openGame(page);
  await page.getByRole('button',{name:'PERFORM POSE'}).tap();
  await expect(page.locator('#score')).toHaveText('0');
  await setPose(page,1,2,3);await setPose(page,3,1,2);await setPose(page,2,3,1);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
