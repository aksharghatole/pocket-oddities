import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Night Market');
  await page.getByRole('button',{name:'Play Pocket Night Market'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Night Market');
}
async function pay(page,a,b){
  await page.getByRole('button',{name:'COIN '+a,exact:true}).tap();
  await page.getByRole('button',{name:'COIN '+b,exact:true}).tap();
  await page.getByRole('button',{name:'PAY',exact:true}).tap();
}
test('Pocket Night Market makes three exact payments by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  await pay(page,2,3);await pay(page,2,3);await pay(page,2,4);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('45');
  expect(errors).toEqual([]);
});
test('Pocket Night Market closes after three wrong payments and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'PAY',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});