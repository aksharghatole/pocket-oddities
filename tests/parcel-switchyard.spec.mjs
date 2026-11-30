import {test,expect} from '@playwright/test';

test('Parcel Switchyard routes six parcels using Android touch switches',async({page})=>{
 test.setTimeout(30000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Parcel Switchyard');
 await page.getByRole('button',{name:'Play Parcel Switchyard'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Parcel Switchyard');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const routes=[0,3,1,2,3,0];
 let gateA=0,gateB=0;
 const touch=(x,y)=>page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
 for(let i=0;i<routes.length;i++){
  const nextA=routes[i]>=2?1:0,nextB=routes[i]%2;
  if(nextA!==gateA){await touch(180,183);gateA=nextA;}
  if(nextB!==gateB){await touch(180,260);gateB=nextB;}
  await expect(page.locator('#score')).toHaveText(String((i+1)*(i+12)),{timeout:6000});
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five parcels');
 expect(errors).toEqual([]);
});