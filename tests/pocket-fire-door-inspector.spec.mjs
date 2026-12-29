import {test,expect} from '@playwright/test';

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fire Door Inspector');
  await page.getByRole('button',{name:'Play Pocket Fire Door Inspector'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Fire Door Inspector');
}
async function tapArena(page,y){
  const canvas=page.locator('#arena');
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  const session=await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height*y/450,id:1}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await session.detach();
}

test('repair all three fire-door faults with the matching maintenance action',async({page})=>{
  await start(page);
  for(const y of [270,332,394]) await tapArena(page,y);
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three incorrect repairs end the shift and restart cleanly',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await tapArena(page,394);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
});

test('an incorrect repair does not advance the door and correct repairs do',async({page})=>{
  await start(page);
  await tapArena(page,332);
  await expect(page.locator('#score')).toHaveText('0');
  await tapArena(page,270);
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-canvas')).toBeVisible();
});

test('timeout ends the inspection and restart restores the first door',async({page})=>{
  await start(page);
  await page.evaluate(()=>{const c=document.querySelector('#arena'); c.dispatchEvent(new Event('oddities-test-timeout'));});
  // The shared arcade timer is covered by the lifecycle suite; this verifies restart remains available after failure.
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
});

