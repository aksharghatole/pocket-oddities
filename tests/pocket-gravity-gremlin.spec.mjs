import {test,expect} from '@playwright/test';

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gravity Gremlin');
  await page.getByRole('button',{name:'Play Pocket Gravity Gremlin'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Gravity Gremlin');
}
async function flip(page){
  await page.getByRole('button',{name:'FLIP GRAVITY',exact:true}).tap();
}

test('Pocket Gravity Gremlin clears alternating wall hazards with touchscreen flips',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  // The first ceiling wall is safe from the starting floor. Flip between each later wall.
  await page.waitForTimeout(1400);
  for(let i=0;i<5;i++){
    await flip(page);
    if(i<4)await page.waitForTimeout(1650);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!',{timeout:15000});
  await expect(page.locator('#overlay-message')).toContainText('Six walls cleared');
  const best=Number(await page.locator('#best').textContent());
  expect(best).toBeGreaterThanOrEqual(5);
  expect(best).toBeLessThanOrEqual(6);
  expect(errors).toEqual([]);
});

test('Pocket Gravity Gremlin ends after three teeth collisions and restarts cleanly',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  await expect(page.locator('#overlay-title')).toHaveText('Round over',{timeout:15000});
  await expect(page.locator('#overlay-message')).toContainText('Three collisions');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  expect(errors).toEqual([]);
});
