import {test,expect} from '@playwright/test';

test('Cave Listener finds the exit through touch moves',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Cave Listener');
 await page.getByRole('button',{name:'Play Cave Listener'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Cave Listener');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const move=async(r,c)=>canvas.tap({position:{x:box.width*(60+c*48+24)/360,y:box.height*(135+r*48+24)/450}});
 for(let c=1;c<=4;c++)await move(4,c);
 await move(3,4);await move(2,4);await move(2,3);await move(2,2);
 await move(1,2);await move(0,2);await move(0,3);await move(0,4);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('found daylight');
 expect(errors).toEqual([]);
});
