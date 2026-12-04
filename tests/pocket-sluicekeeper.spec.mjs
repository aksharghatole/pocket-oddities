import {test,expect} from '@playwright/test';

async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sluicekeeper');
 await page.getByRole('button',{name:'Play Pocket Sluicekeeper'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Sluicekeeper');
}
async function tapArena(page,x,y){
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*x/360,y:box.y+box.height*y/450,id:1}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
}

test('touch the gates to route six tide units to the three target marks',async({page})=>{
 await start(page);
 for(const gate of [128,128,232,128,232,128]){
  await tapArena(page,gate,286);
 }
 await expect(page.locator('#score')).toHaveText('30');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three dry gate taps end the run and restart',async({page})=>{
 await start(page);
 for(let i=0;i<3;i++) await tapArena(page,232,286);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
});
