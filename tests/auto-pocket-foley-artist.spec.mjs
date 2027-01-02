import {test,expect} from '@playwright/test';
test('compact Android touchscreen records all three film soundtracks',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Foley Artist');
  await page.getByRole('button',{name:'Play Pocket Foley Artist',exact:true}).tap();
  const play=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#game-controls .control-btn')).toHaveCount(6);
  for(const sound of ['RAIN','GRAVEL','KEYS','METAL','GRAVEL','KEYS','STATIC','METAL','KEYS'])await play(sound);
  await expect(page.locator('#overlay-message')).toContainText('Three soundtracks recorded');
  await expect(page.locator('#score')).toHaveText('60');
});
test('compact Android touchscreen can restart after three bad takes',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Foley Artist');
  await page.getByRole('button',{name:'Play Pocket Foley Artist',exact:true}).tap();
  const play=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await play('STATIC');await play('STATIC');await play('STATIC');
  await expect(page.locator('#overlay-message')).toContainText('Three spoiled takes');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-controls')).toContainText('RAIN');
});
