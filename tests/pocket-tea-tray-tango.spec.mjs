import {test,expect} from '@playwright/test';

async function openTea(page){
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.locator('#game-search').fill('Pocket Tea Tray Tango');
  await page.getByRole('button',{name:'Play Pocket Tea Tray Tango'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tea Tray Tango');
}
async function tapTray(page,x){
  const box=await page.locator('#arena').boundingBox();
  await page.touchscreen.tap(box.x+x*box.width/360,box.y+240*box.height/450);
}

test('Pocket Tea Tray Tango keeps all cups upright with mobile touch braces',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openTea(page);
  for(const side of ['left','right','left','right','right','left']){
    await tapTray(page,side==='left'?105:255);
  }
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Six clean braces');
  expect(errors).toEqual([]);
});

test('Pocket Tea Tray Tango ends after two spills and restarts',async({page})=>{
  await openTea(page);
  await tapTray(page,255); // first slosh is right: this brace is wrong
  await tapTray(page,105); // second slosh is left: wrong again
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
