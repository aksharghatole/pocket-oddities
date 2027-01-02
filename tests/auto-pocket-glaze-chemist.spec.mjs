import {test,expect} from '@playwright/test';
const recipes=[
 {silica:2,flux:1,alumina:2,temp:2},
 {silica:1,flux:3,alumina:1,temp:3},
 {silica:3,flux:2,alumina:3,temp:1}
];
const labels={silica:'SILICA',flux:'FLUX',alumina:'ALUMINA',temp:'KILN TEMP'};
test('compact Android touchscreen completes all three glaze cards',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Glaze Chemist');
 await page.getByRole('button',{name:'Play Pocket Glaze Chemist',exact:true}).tap();
 for(const recipe of recipes){
  for(const [dial,target] of Object.entries(recipe))
   for(let i=0;i<target;i++)await page.getByRole('button',{name:labels[dial]+' +',exact:true}).tap();
  await page.getByRole('button',{name:'FIRE GLAZE',exact:true}).tap();
 }
 await expect(page.locator('#overlay-message')).toContainText('Three glaze tests matched');
 await expect(page.locator('#score')).toHaveText('60');
});
test('three failed glaze tests end the shift and restart is available',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Glaze Chemist');
 await page.getByRole('button',{name:'Play Pocket Glaze Chemist',exact:true}).tap();
 const fire=page.getByRole('button',{name:'FIRE GLAZE',exact:true});
 await fire.tap();await fire.tap();await fire.tap();
 await expect(page.locator('#overlay-message')).toContainText('Three test tiles failed');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-controls')).toContainText('FIRE GLAZE');
 await expect(page.locator('#score')).toHaveText('0');
});
