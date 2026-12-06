import {test,expect} from '@playwright/test';

async function openMint(page) {
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Counterfeit Mint');
  await page.getByRole('button',{name:'Play Pocket Counterfeit Mint',exact:true}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Counterfeit Mint');
}
async function press(page,name) {
  await page.getByRole('button',{name,exact:true}).click();
}
async function touchCoin(page,index) {
  const centers=[[88,218],[180,218],[272,218],[88,293],[180,293],[272,293]];
  const [x,y]=centers[index];
  const box=await page.locator('#arena').boundingBox();
  await page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
}

test('Pocket Counterfeit Mint can be solved through mobile touch weighing',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openMint(page);

  await press(page,'PAN LEFT');
  await touchCoin(page,0);await touchCoin(page,1);
  await press(page,'PAN RIGHT');
  await touchCoin(page,2);await touchCoin(page,3);
  await press(page,'WEIGH'); // equal: the fake is among coins 5 and 6

  await press(page,'PAN LEFT');await touchCoin(page,4);
  await press(page,'PAN RIGHT');await touchCoin(page,5);
  await press(page,'WEIGH'); // left is lighter

  await press(page,'GUESS');await touchCoin(page,4);await press(page,'CHECK');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-message')).toContainText('Coin 5 is lighter');
  expect(errors).toEqual([]);
});

test('Pocket Counterfeit Mint rejects unbalanced pans and ends after two wrong guesses',async({page})=>{
  await openMint(page);
  await press(page,'PAN LEFT');await touchCoin(page,0);await touchCoin(page,1);
  await press(page,'PAN RIGHT');await touchCoin(page,2);
  await press(page,'WEIGH');
  await expect(page.locator('#arena')).toBeVisible();
  await expect(page.locator('#game-overlay')).toBeHidden();

  await press(page,'GUESS');await touchCoin(page,0);await press(page,'CHECK');
  await expect(page.locator('#game-overlay')).toBeHidden();
  await press(page,'GUESS');await touchCoin(page,1);await press(page,'CHECK');
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');

  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
