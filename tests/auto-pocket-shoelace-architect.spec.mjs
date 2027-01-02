import {test,expect} from '@playwright/test';
test('compact Android touchscreen completes three custom lacing orders',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Shoelace Architect');
  await page.getByRole('button',{name:'Play Pocket Shoelace Architect',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await expect(page.locator('#game-controls .control-btn')).toHaveCount(7);
  for(const move of ['CROSS','CROSS','STRAIGHT','BOW','LADDER','LADDER','CROSS','DOUBLE KNOT','STRAIGHT','CROSS','STRAIGHT','BOW'])await tap(move);
  await expect(page.locator('#overlay-message')).toContainText('Three shoes laced cleanly');
  await expect(page.locator('#score')).toHaveText('60');
});
test('compact Android touchscreen supports undo, spoiled laces and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Shoelace Architect');
  await page.getByRole('button',{name:'Play Pocket Shoelace Architect',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('CROSS');await tap('UNDO');
  for(let i=0;i<3;i++){await tap('CROSS');await tap('CROSS');await tap('STRAIGHT');await tap('DOUBLE KNOT');}
  await expect(page.locator('#overlay-message')).toContainText('Three spoiled laces');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-controls')).toContainText('CROSS');
});
