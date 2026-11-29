import {test,expect} from '@playwright/test';

test('Pocket Pulse completes a six beat pattern with mobile touch',async({page})=>{
 test.setTimeout(45000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pulse');
 await page.getByRole('button',{name:'Play Pocket Pulse'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Pulse');
 const lanes=['SUN LANE','MOON LANE','MOON LANE','SUN LANE','MOON LANE','SUN LANE'];
 await page.waitForTimeout(850);
 for(let i=0;i<lanes.length;i++){
  await page.getByRole('button',{name:lanes[i]}).tap();
  if(i<lanes.length-1)await page.waitForTimeout(1500);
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
 await expect(page.locator('#overlay-title')).toHaveText('Game over');
 await expect(page.locator('#overlay-message')).toContainText('Three pulses');
});
