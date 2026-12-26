import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hush Lanterns');
  await page.getByRole('button',{name:'Play Pocket Hush Lanterns'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Hush Lanterns');
  await expect(page.locator('#clock')).toHaveText('70s');
}

test('quiet four gardens with touch switches',async({page})=>{
  await start(page);
  for(const switchName of ['WEST','MOON','EAST','WEST']){
    await page.getByRole('button',{name:switchName,exact:true}).tap();
    await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four gardens asleep');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three glowing checks end the shift; restart keeps controls usable',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('70s');
  await page.getByRole('button',{name:'WEST',exact:true}).tap();
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('25');
});
