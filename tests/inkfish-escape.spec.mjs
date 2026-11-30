import {test,expect} from '@playwright/test';

test('Inkfish Escape steers by touch and spends an ink cloud',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Inkfish Escape');
 await page.getByRole('button',{name:'Play Inkfish Escape'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Inkfish Escape');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 const point=(x,y)=>({x:box.x+box.width*x/360,y:box.y+box.height*y/450,id:1});
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(180,320)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(220,260)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
 await page.getByRole('button',{name:'INK CLOUD'}).tap();
 await expect(page.locator('#overlay-title')).toHaveCount(0);
 expect(errors).toEqual([]);
});
