import {test,expect} from '@playwright/test';
test('compact Android touchscreen routes all three districts and certifies 60 points',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:320,height:700});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Grid Load Dispatcher');
  await page.getByRole('button',{name:'Play Pocket Grid Load Dispatcher',exact:true}).tap();
  const canvas=page.locator('#arena');
  const tap=async(x,y)=>{const b=await canvas.boundingBox();await canvas.tap({position:{x:b.width*x/360,y:b.height*y/450}});};
  const button=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  const targets=[[0,1,2,0,1,2],[0,1,2,1,2,0],[0,1,2,1,2,0]];
  const feederX=[70,180,290],loadX=[95,265],loadY=[145,215,285];
  for(const assignment of targets){
    for(let i=0;i<6;i++){await tap(loadX[i%2],loadY[Math.floor(i/2)]);await tap(feederX[assignment[i]],374);}
    await button('CERTIFY LOADS');
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('60');
  expect(errors).toEqual([]);
});
test('touch users can undo a routing and restart a failed shift',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Grid Load Dispatcher');
  await page.getByRole('button',{name:'Play Pocket Grid Load Dispatcher',exact:true}).tap();
  const canvas=page.locator('#arena');
  const tap=async(x,y)=>{const b=await canvas.boundingBox();await canvas.tap({position:{x:b.width*x/360,y:b.height*y/450}});};
  await tap(95,145);await tap(70,374);await page.getByRole('button',{name:'UNDO LAST',exact:true}).tap();
  await expect(canvas).toBeVisible();
  await page.getByRole('button',{name:'RESTART',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('0');
});
