import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Harbor Hush');
 await page.getByRole('button',{name:'Play Pocket Harbor Hush'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Harbor Hush');
 return errors;
}
async function call(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('answer all six fog signals with touch controls',async({page})=>{
 const errors=await start(page);
 for(const response of ['SOUND HORN','LET IT PASS','SOUND HORN','LET IT PASS','SOUND HORN','LET IT PASS']) await call(page,response);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('6');
 expect(errors).toEqual([]);
});
test('three wrong calls end the watch and restart',async({page})=>{
 await start(page);
 for(const response of ['LET IT PASS','SOUND HORN','LET IT PASS']) await call(page,response);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});