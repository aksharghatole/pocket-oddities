import {test,expect} from '@playwright/test';

test('Pocket Puppet Parade places all poses with Android touchscreen taps',async({page})=>{
 test.setTimeout(30000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Puppet Parade');
 await page.getByRole('button',{name:'Play Pocket Puppet Parade'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Puppet Parade');
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const poses=[
  [[112,205],[248,205],[146,348],[214,348]],
  [[108,170],[252,235],[116,352],[244,352]],
  [[95,230],[265,230],[128,338],[232,338]]
 ];
 for(let round=0;round<poses.length;round++){
  let box=await canvas.boundingBox();expect(box).not.toBeNull();
  for(const [x,y] of poses[round]){
   box=await canvas.boundingBox();expect(box).not.toBeNull();
   await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
  }
  box=await canvas.boundingBox();expect(box).not.toBeNull();
  await page.touchscreen.tap(box.x+box.width*180/360,box.y+box.height*390/450);
  if(round<2)await expect(page.locator('#score')).toHaveText(String((round+1)*12));
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});