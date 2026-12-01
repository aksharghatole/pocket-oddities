import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Blackout');
  await page.getByRole('button',{name:'Play Pocket Blackout'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Blackout');
}
async function beam(page,x,y){
  const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
  await page.locator('#arena').tap({position:{x:box.width*x/360,y:box.height*y/450}});
}
test('Pocket Blackout finds three hidden objects with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const [x,y] of [[76,145],[275,224],[138,352]])await beam(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Blackout restarts the search with a fresh battery',async({page})=>{
  await openGame(page);
  for(const [x,y] of [[76,145],[275,224],[138,352]])await beam(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  await page.getByRole('button',{name:'Play again'}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
