import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Portrait Parlor');
 await page.getByRole('button',{name:'Play Pocket Portrait Parlor'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Portrait Parlor');
 return errors;
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('memorize and assemble all four requested portraits on touch controls',async({page})=>{
 const errors=await start(page);
 const outfits=[['HAT','BOW'],['GLASSES','SCARF'],['HAT','SCARF'],['GLASSES','BOW']];
 for(const outfit of outfits){
   await press(page,'READY');
   for(const item of outfit) await press(page,item);
   await press(page,'SNAP PORTRAIT');
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('4');
 expect(errors).toEqual([]);
});
test('three wrong portraits end the sitting and restart cleanly',async({page})=>{
 await start(page);
 for(let i=0;i<3;i++){
   await press(page,'READY');await press(page,'HAT');await press(page,'GLASSES');await press(page,'SNAP PORTRAIT');
 }
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});