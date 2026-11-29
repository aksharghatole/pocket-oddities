import {test,expect} from '@playwright/test';

test('Dial Tone finds all five hidden stations with touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Dial Tone');
 await page.getByRole('button',{name:'Play Dial Tone'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Dial Tone');
 const left=page.getByRole('button',{name:'TUNE LEFT'});
 const right=page.getByRole('button',{name:'TUNE RIGHT'});
 const scan=page.getByRole('button',{name:'SCAN'});
 const goals=[8,3,11,5,9],starts=[2,9,4,8,1];
 for(let i=0;i<goals.length;i++){
   const clockwise=(goals[i]-starts[i]+12)%12;
   const count=clockwise<=6?clockwise:12-clockwise;
   const control=clockwise<=6?right:left;
   for(let turn=0;turn<count;turn++)await control.tap();
   await scan.tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five hidden stations');
 expect(errors).toEqual([]);
});
