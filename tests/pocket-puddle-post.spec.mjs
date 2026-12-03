import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Puddle Post');
 await page.getByRole('button',{name:'Play Pocket Puddle Post'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Puddle Post');
 return errors;
}
async function fork(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('read the crosswind and deliver all five rain letters by touch',async({page})=>{
 const errors=await start(page);
 for(const turn of ['CENTER','CENTER','CENTER','RIGHT','LEFT']) await fork(page,turn);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('5');
 expect(errors).toEqual([]);
});
test('three wrong forks flood the postbox and restart',async({page})=>{
 await start(page);
 for(const turn of ['LEFT','RIGHT','CENTER']) await fork(page,turn);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});