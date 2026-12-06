import {test,expect} from '@playwright/test';

async function openPost(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pendulum Post');
  await page.getByRole('button',{name:'Play Pendulum Post'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pendulum Post');
}

async function release(page){
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  await canvas.tap({position:{x:180*box.width/360,y:220*box.height/450}});
}

test('Pendulum Post accepts touch releases and completes a shift',async({page})=>{
  test.setTimeout(35000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openPost(page);
  for(let i=0;i<120&&await page.locator('#game-overlay').evaluate(el=>el.classList.contains('hidden'));i++){
    await release(page);
    await page.waitForTimeout(220);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight letters landed safely');
  expect(errors).toEqual([]);
});

test('Pendulum Post ends after eight consecutive misses and restarts',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openPost(page);
  await page.waitForTimeout(1000);
  for(let i=0;i<8;i++){
    if(!await page.locator('#game-overlay').evaluate(el=>el.classList.contains('hidden')))break;
    await release(page);
  }
  await expect(page.locator('#overlay-message')).toContainText('Eight letters in a row missed');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#game-overlay')).toHaveClass(/hidden/);
  expect(errors).toEqual([]);
});
