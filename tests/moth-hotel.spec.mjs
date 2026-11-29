import {test,expect} from '@playwright/test';

test('Moth Hotel settles five guests with touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Moth Hotel');
 await page.getByRole('button',{name:'Play Moth Hotel'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Moth Hotel');
 const guests=[{room:0,bright:true},{room:2,bright:true},{room:1,bright:false},{room:0,bright:false},{room:2,bright:false}];
 const lamps=[false,false,false];
 for(const guest of guests){
   if(lamps[guest.room]!==guest.bright){
     await page.getByRole('button',{name:'ROOM '+(guest.room+1)}).tap();
     lamps[guest.room]=!lamps[guest.room];
   }
   await page.getByRole('button',{name:'CHECK IN'}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five sleepy guests');
 expect(errors).toEqual([]);
});
