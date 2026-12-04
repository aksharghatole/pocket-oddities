import {test,expect} from '@playwright/test';

async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cloudhook');
 await page.getByRole('button',{name:'Play Pocket Cloudhook'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Cloudhook');
}
async function dragOnCanvas(page,fromX,fromY,toX,toY){
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 const point=(x,y)=>({x:box.x+box.width*x/360,y:box.y+box.height*y/450,id:1});
 const session=await page.context().newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(fromX,fromY)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(toX,toY)]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
}
async function launch(page,targetX){
 const pull=50,vy=430+pull*1.5,gravity=560,dy=360-174;
 const flight=(vy-Math.sqrt(vy*vy-2*gravity*dy))/gravity;
 const releaseX=180-(targetX-180)/(flight*14);
 await dragOnCanvas(page,180,360,releaseX,360+pull);
}

test('touch-launch five rings into the beacon skyway',async({page})=>{
 await start(page);
 for(const target of [180,232,128,214,148]){
  await launch(page,target);
  await expect(page.locator('#instruction')).toContainText(/Hook secured|Every beacon is linked/,{timeout:5000});
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three missed touch launches end the run and restart',async({page})=>{
 await start(page);
 for(let miss=0;miss<3;miss++){
  await dragOnCanvas(page,180,360,70,410);
  await expect(page.locator('#instruction')).toContainText(/Missed the beacon|Three rings slipped away/,{timeout:5000});
 }
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
});
