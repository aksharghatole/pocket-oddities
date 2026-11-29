import {test,expect} from '@playwright/test';

test('Kintsugi Kiln mends all six bowls with touchscreen turns',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Kintsugi Kiln');
  await page.getByRole('button',{name:'Play Kintsugi Kiln'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Kintsugi Kiln');

  const arena=page.locator('#arena');
  const box=await arena.boundingBox();
  const tapAt=async(x,y)=>page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
  const turns=[5,4,3,4,4,5];

  for(let bowl=0;bowl<turns.length;bowl++){
    for(let i=0;i<turns[bowl];i++)await tapAt(282,384);
    await tapAt(180,384);
    if(bowl<turns.length-1){
      await expect(page.locator('#level-pill')).toContainText(String(bowl+2).padStart(2,'0'));
    }
  }

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Six keepsakes');
  expect(errors).toEqual([]);
});
