import {test,expect} from '@playwright/test';

test('Parcel Switchyard routes six parcels using Android touch switches',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Parcel Switchyard');
 await page.getByRole('button',{name:'Play Parcel Switchyard'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Parcel Switchyard');
 const routes=[0,3,1,2,3,0];
 let gateA=0,gateB=0;
 const switchA=page.getByRole('button',{name:/SWITCH A/i});
 const switchB=page.getByRole('button',{name:/SWITCH B/i});
 for(let i=0;i<routes.length;i++){
  const nextA=routes[i]>=2?1:0,nextB=routes[i]%2;
  if(nextA!==gateA){await switchA.tap();gateA=nextA;}
  if(nextB!==gateB){await switchB.tap();gateB=nextB;}
  // Set each upcoming route 650ms before its trolley samples the switches.
  if(i===0)await page.waitForTimeout(2100);
  else await page.waitForTimeout(2750);
 }
 await page.waitForTimeout(800);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five parcels');
 expect(errors).toEqual([]);
});
