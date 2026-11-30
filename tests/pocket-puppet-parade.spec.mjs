import {test,expect} from '@playwright/test';

test('Pocket Puppet Parade matches all poses with Android touch drags',async({page})=>{
 test.setTimeout(30000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Puppet Parade');
 await page.getByRole('button',{name:'Play Pocket Puppet Parade'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Puppet Parade');
 const canvas=page.locator('#arena');
 const session=await page.context().newCDPSession(page);
 const drag=async(from,to)=>{
  const box=await canvas.boundingBox();expect(box).not.toBeNull();
  const p=(xy)=>({x:box.x+box.width*xy[0]/360,y:box.y+box.height*xy[1]/450,id:1});
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p(from)]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p(to)]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(40);
 };
 const home=[[130,225],[230,225],[145,350],[215,350]];
 const poses=[
  [[112,205],[248,205],[146,348],[214,348]],
  [[108,170],[252,235],[116,352],[244,352]],
  [[95,230],[265,230],[128,338],[232,338]]
 ];
 for(let round=0;round<poses.length;round++){
  for(let joint=0;joint<4;joint++)await drag(home[joint],poses[round][joint]);
  const box=await canvas.boundingBox();expect(box).not.toBeNull();
  await page.touchscreen.tap(box.x+box.width*180/360,box.y+box.height*390/450);
  if(round<2)await expect(page.locator('#score')).toHaveText(String((round+1)*12));
 }
 await session.detach();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});