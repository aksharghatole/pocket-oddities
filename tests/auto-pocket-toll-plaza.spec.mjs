import {test,expect} from '@playwright/test';
const answers=['LOCAL GATE','TAG EXPRESS','TALL VEHICLES','LOCAL GATE','TALL VEHICLES','TAG EXPRESS','TAG EXPRESS','LOCAL GATE','TALL VEHICLES'];
test('compact Android touchscreen clears all nine toll vehicles',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Toll Plaza');
 await page.getByRole('button',{name:'Play Pocket Toll Plaza',exact:true}).tap();
 for(const gate of answers){await page.getByRole('button',{name:gate,exact:true}).tap();await page.getByRole('button',{name:'ROUTE VEHICLE',exact:true}).tap();}
 await expect(page.locator('#overlay-message')).toContainText('Nine vehicles routed safely');
 await expect(page.locator('#score')).toHaveText('90');
});
test('three incorrect gates end the shift and restart resets the queue',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Toll Plaza');
 await page.getByRole('button',{name:'Play Pocket Toll Plaza',exact:true}).tap();
 for(const gate of ['TALL VEHICLES','LOCAL GATE','TAG EXPRESS']){await page.getByRole('button',{name:gate,exact:true}).tap();await page.getByRole('button',{name:'ROUTE VEHICLE',exact:true}).tap();}
 await expect(page.locator('#overlay-message')).toContainText('Three vehicles were sent');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
 await expect(page.locator('#game-controls')).toContainText('ROUTE VEHICLE');
});
