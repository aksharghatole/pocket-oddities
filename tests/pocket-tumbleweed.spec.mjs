import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tumbleweed');
  await page.getByRole('button',{name:'Play Pocket Tumbleweed'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tumbleweed');
}
async function steer(page,lane){await page.getByRole('button',{name:['LEFT LANE','MIDDLE LANE','RIGHT LANE'][lane]}).tap();}
test('Pocket Tumbleweed follows seed tufts through all eight lanes',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const lane of [1,0,2,1,0,2,1,0])await steer(page,lane);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('16');
  expect(errors).toEqual([]);
});
test('Pocket Tumbleweed loses three lives on rocks and restarts',async({page})=>{
  await openGame(page);
  for(const lane of [0,2,1])await steer(page,lane);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
