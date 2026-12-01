import {test,expect} from '@playwright/test';

test('Pocket Orrery solves three conjunction charts with touch',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Orrery');
 await page.getByRole('button',{name:'Play Pocket Orrery'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Orrery');
 const steps=[4,5,7];
 for(const n of steps){
  for(let i=0;i<n;i++)await page.getByRole('button',{name:/PULSE ORBITS/}).tap();
  await page.getByRole('button',{name:/OBSERVE/}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});

test('Pocket Orrery ends after three early observations and restarts',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Orrery');
 await page.getByRole('button',{name:'Play Pocket Orrery'}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:/OBSERVE/}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
});