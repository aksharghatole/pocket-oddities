import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Eggkeeper');
  await page.getByRole('button',{name:'Play Pocket Eggkeeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Eggkeeper');
}
async function chooseNest(page,lane){
  const box=await page.locator('#arena').boundingBox();
  expect(box).not.toBeNull();
  const x=60+lane*60;
  await page.locator('#arena').tap({position:{x:box.width*x/360,y:box.height*370/450}});
}
async function catchEgg(page){await page.getByRole('button',{name:/CATCH EGG/}).tap();}
test('Pocket Eggkeeper reads gusts and catches all three eggs with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const lane of [4,0,2]){await chooseNest(page,lane);await catchEgg(page);}
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
test('Pocket Eggkeeper counts a missed catch and can recover',async({page})=>{
  await openGame(page);
  await chooseNest(page,2);await catchEgg(page);
  await expect(page.locator('#score')).toHaveText('0');
  await chooseNest(page,4);await catchEgg(page);
  await chooseNest(page,0);await catchEgg(page);
  await chooseNest(page,2);await catchEgg(page);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  await page.getByRole('button',{name:'Play again'}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
