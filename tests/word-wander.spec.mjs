import {test,expect} from '@playwright/test';

const routes=[
 [[0,0],[0,1],[0,2],[0,3]],
 [[0,2],[1,2],[2,2],[3,2]],
 [[0,0],[0,1],[0,2],[1,2]]
];

async function traceTouch(page,points){
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 const toScreen=([r,c])=>({x:box.x+box.width*(38+c*72+32)/360,y:box.y+box.height*(148+r*72+32)/450,id:1});
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[toScreen(points[0])]});
 for(const point of points.slice(1))await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[toScreen(point)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
}

test('Word Wander traces three words with Android touch',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Word Wander');
 await page.getByRole('button',{name:'Play Word Wander'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Word Wander');
 for(const route of routes){await traceTouch(page,route);await page.waitForTimeout(100);}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Three little words');
 expect(errors).toEqual([]);
});
