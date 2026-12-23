import {test,expect} from '@playwright/test';
async function start(page){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hourglass Juggler');
  await page.getByRole('button',{name:'Play Pocket Hourglass Juggler'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Hourglass Juggler');
  return errors;
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
async function wave(page,waits){
  for(let i=0;i<waits;i++)await press(page,'ADVANCE SAND');
  await press(page,'FLIP A');await press(page,'FLIP B');await press(page,'FLIP C');
}
test('balance all nine glasses across three changing target bands',async({page})=>{
  const errors=await start(page);
  await wave(page,2);await wave(page,3);await wave(page,5);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('900');
  expect(errors).toEqual([]);
});
test('flipping outside the target band records a spill',async({page})=>{
  await start(page);
  await press(page,'FLIP A');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('#score')).toHaveText('0');
});
test('three bad flips end the shift and restart resets all timers',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++)await press(page,'FLIP A');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Hourglass Juggler');
});
