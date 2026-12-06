import {test,expect} from '@playwright/test';

async function openCounter(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Change Counter');
  await page.getByRole('button',{name:'Play Pocket Change Counter'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Change Counter');
}

async function tapCoin(page,index){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  const x=index%2?195:65,y=index<2?220:307;
  await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

test('Pocket Change Counter makes exact fares with mobile touch',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openCounter(page);
  for(const coins of [[1,2],[0,1,2],[1,2]]){
    for(const coin of coins)await tapCoin(page,coin);
    await page.getByRole('button',{name:'CHECK TOTAL'}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three customers got exact change');
  expect(errors).toEqual([]);
});

test('Pocket Change Counter closes after three wrong totals and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openCounter(page);
  for(let i=0;i<3;i++){
    await tapCoin(page,3);
    await page.getByRole('button',{name:'CHECK TOTAL'}).tap();
  }
  await expect(page.locator('#overlay-message')).toContainText('Three totals were wrong');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
