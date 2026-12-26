import {test,expect} from '@playwright/test';

test('Pocket Snowplow clears three routes through touch moves and restarts',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Snowplow');
  await page.getByRole('button',{name:'Play Pocket Snowplow'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Snowplow');
  const moves=[[2,4],[2,3],[2,2],[1,2],[1,1],[2,1],[3,1]];
  async function touchTile(x,y){
    const box=await page.locator('#arena').boundingBox();
    await page.touchscreen.tap(box.x+(55+x*50)*box.width/360,box.y+(120+y*50)*box.height/450);
  }
  for(let level=0;level<3;level++){
    for(const [x,y] of moves)await touchTile(x,y);
    if(level<2)await expect(page.locator('#level-pill')).toContainText(String(level+2).padStart(2,'0'));
  }
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All three drains are clear');
  expect(errors).toEqual([]);
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
