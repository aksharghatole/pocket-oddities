import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Mini Golf');
 await page.getByRole('button',{name:'Play Pocket Mini Golf'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Mini Golf');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('aim and sink all three cups with mobile controls',async({page})=>{
 await start(page);
 await press(page,'PUTT');
 for(let i=0;i<3;i++)await press(page,'AIM LEFT');
 await press(page,'PUTT');
 await press(page,'POWER +');
 await press(page,'PUTT');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
test('three bad lines end a hole and restart resets aim',async({page})=>{
 await start(page);
 for(let i=0;i<4;i++)await press(page,'AIM RIGHT');
 for(let i=0;i<3;i++)await press(page,'PUTT');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
