import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kite Tamer');
 await page.getByRole('button',{name:'Play Pocket Kite Tamer'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Kite Tamer');
 return errors;
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('read the crosswind and steer through all six hoops with touch controls',async({page})=>{
 const errors=await start(page);
 for(const move of ['LET IT FLY','LET IT FLY','LET IT FLY','PULL LEFT','LET IT FLY','PULL RIGHT']) await press(page,move);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('6');
 expect(errors).toEqual([]);
});
test('three missed hoops end the flight and restart',async({page})=>{
 await start(page);
 for(let i=0;i<3;i++) await press(page,'PULL LEFT');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
