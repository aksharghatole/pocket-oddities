import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sumo Standoff');
 await page.getByRole('button',{name:'Play Pocket Sumo Standoff'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Sumo Standoff');
}
async function move(page,name){await page.getByRole('button',{name,exact:true}).tap();}
test('use touch stances to push the rival out of the ring',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await start(page);
 for(const choice of ['ADVANCE','BRACE','BRACE','SHOVE','ADVANCE','SHOVE','BRACE','ADVANCE','SHOVE'])await move(page,choice);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('rival is out');
 await expect(page.locator('#best')).toHaveText('20');
 expect(errors).toEqual([]);
});
test('twelve defensive turns end the round and restart resets the duel',async({page})=>{
 await start(page);
 for(let i=0;i<12;i++)await move(page,'BRACE');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await expect(page.locator('#overlay-message')).toContainText('Twelve turns');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
