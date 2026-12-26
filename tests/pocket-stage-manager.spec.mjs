import {test,expect} from '@playwright/test';

async function openManager(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Stage Manager');
  await page.getByRole('button',{name:'Play Pocket Stage Manager'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Stage Manager');
}

async function tapAt(page,x,y){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}

test('Pocket Stage Manager cues all six performers with touch',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openManager(page);
  for(const lane of [0,1,2,0,2,1]){
    const x=76+lane*102;
    await tapAt(page,x,265);
    await tapAt(page,x,379);
    await tapAt(page,180,320);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Six clean cues');
  expect(errors).toEqual([]);
});

test('Pocket Stage Manager ends after three missed cues and restarts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openManager(page);
  for(let i=0;i<3;i++)await tapAt(page,76,379);
  await expect(page.locator('#overlay-message')).toContainText('Three cues were missed');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
