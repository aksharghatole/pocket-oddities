import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Almost There');
  await page.getByRole('button',{name:'Play Pocket Almost There'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Almost There');
  await expect(page.locator('#clock')).toHaveText('50s');
}

async function move(page,direction,count) {
  for(let i=0;i<count;i++) await page.getByRole('button',{name:direction,exact:true}).tap();
}

test('nudge into all five marks with Android touch controls',async({page})=>{
  await start(page);
  for(const [direction,count] of [['LEFT',4],['RIGHT',9],['LEFT',3],['RIGHT',14],['RIGHT',3]]){
    await move(page,direction,count);
    await page.getByRole('button',{name:'STOP',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five impossible little stops');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three off-mark stops end the shift and restart',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'STOP',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('clip escaped');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('50s');
  await page.getByRole('button',{name:'RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'STOP',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
