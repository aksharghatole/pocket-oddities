import {test,expect} from '@playwright/test';

async function openBanquet(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Banquet Seating');
  await page.getByRole('button',{name:'Play Pocket Banquet Seating'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Banquet Seating');
}

async function tapCard(page,index){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  await canvas.tap({position:{x:(57+79*index)*box.width/360,y:403*box.height/450}});
}

test('Pocket Banquet Seating solves all three clue sets using touch cards',async({page})=>{
  test.setTimeout(20000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openBanquet(page);
  const solutions=[[0,1,2,3],[2,1,0,3],[2,1,0,3]];
  for(const round of solutions){
    for(const guest of round)await tapCard(page,guest);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All three tables are seated');
  expect(errors).toEqual([]);
});

test('Pocket Banquet Seating ends after three wrong seats and restarts cleanly',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openBanquet(page);
  for(let mistake=0;mistake<3;mistake++)await tapCard(page,1);
  await expect(page.locator('#overlay-message')).toContainText('Three guests were sent to the wrong place');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  await tapCard(page,0);
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
