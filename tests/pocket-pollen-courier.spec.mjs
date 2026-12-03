import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pollen Courier');
 await page.getByRole('button',{name:'Play Pocket Pollen Courier'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Pollen Courier');
 return errors;
}
async function bed(page,n){await page.getByRole('button',{name:['BED ONE','BED TWO','BED THREE','BED FOUR'][n],exact:true}).tap();}
test('deliver five blooms with Android touch controls',async({page})=>{
 const errors=await start(page);
 for(const n of [1,2,0,3,1])await bed(page,n);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('5');
 expect(errors).toEqual([]);
});
test('three wrong beds end a route and restart',async({page})=>{
 await start(page);
 for(const n of [0,1,0])await bed(page,n);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
