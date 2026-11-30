import {test,expect} from '@playwright/test';

test('Small-Island Accord reaches peace through five touch decisions',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Small-Island Accord');
 await page.getByRole('button',{name:'Play Small-Island Accord'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Small-Island Accord');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const tapY=async(y)=>canvas.tap({position:{x:box.width*180/360,y:box.height*y/450}});
 for(const y of [271,199,199,199,199])await tapY(y);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Both islands signed');
 expect(errors).toEqual([]);
});
