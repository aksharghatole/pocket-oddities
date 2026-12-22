import {test,expect} from '@playwright/test';

test('Pocket Pulse completes a six beat pattern with mobile touch',async({page})=>{
 test.setTimeout(45000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pulse');
 await page.getByRole('button',{name:'Play Pocket Pulse'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Pulse');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 const lanes=[0,1,1,0,1,0];
 const started=Date.now();
 for(let i=0;i<lanes.length;i++){
  const target=1100+i*1500;
  const wait=target-(Date.now()-started);
  if(wait>0)await page.waitForTimeout(wait);
  const x=lanes[i]===0?104:256;
  await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*318/450);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Six pulses');
 expect(errors).toEqual([]);
});

test('Pocket Pulse ends after three missed pulses',async({page})=>{
 test.setTimeout(20000);
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pulse');
 await page.getByRole('button',{name:'Play Pocket Pulse'}).tap();
 await page.waitForTimeout(6200);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await expect(page.locator('#overlay-message')).toContainText('Three pulses');
});
