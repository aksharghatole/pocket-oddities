import {test,expect} from '@playwright/test';

async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:320,height:680});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Incline Engineer');
 await page.getByRole('button',{name:'Play Pocket Incline Engineer',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Incline Engineer');
 return errors;
}
async function tap(page,name){await page.getByRole('button',{name,exact:true}).tap();}
async function set(page,angle,grip){
 let a=15,g=3;
 while(a>angle){await tap(page,'ANGLE −');a--;}while(a<angle){await tap(page,'ANGLE +');a++;}
 while(g>grip){await tap(page,'GRIP −');g--;}while(g<grip){await tap(page,'GRIP +');g++;}
}
test('compact Android touchscreen calibrates all three cargo ramps',async({page})=>{
 const errors=await start(page);
 for(const [a,g] of [[12,2],[18,4],[22,1]]){await set(page,a,g);await tap(page,'TEST RAMP');}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('60');
 expect(errors).toEqual([]);
});
test('three missed tests end the shift and restart restores the controls',async({page})=>{
 await start(page);await set(page,8,1);await tap(page,'TEST RAMP');await tap(page,'TEST RAMP');await tap(page,'TEST RAMP');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
