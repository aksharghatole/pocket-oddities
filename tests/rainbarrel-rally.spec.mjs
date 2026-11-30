import {test,expect} from '@playwright/test';

test('Rainbarrel Rally steers the barrel with Android touch',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Rainbarrel Rally');
 await page.getByRole('button',{name:'Play Rainbarrel Rally'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Rainbarrel Rally');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 const point=(x,y)=>({x:box.x+box.width*x/360,y:box.y+box.height*y/450,id:1});
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(180,380)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(260,380)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
 await expect(page.locator('#overlay-title')).toBeHidden();
 expect(errors).toEqual([]);
});
