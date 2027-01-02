import {test,expect} from '@playwright/test';
test('compact Android touchscreen completes all three falcon recalls',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Falconry Flight Coach');
  await page.getByRole('button',{name:'Play Pocket Falconry Flight Coach',exact:true}).tap();
  await page.getByRole('button',{name:'HEIGHT UP',exact:true}).tap();
  await page.getByRole('button',{name:'LURE LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'RELEASE',exact:true}).tap();
  await page.getByRole('button',{name:'HEIGHT UP',exact:true}).tap();
  await page.getByRole('button',{name:'HEIGHT UP',exact:true}).tap();
  await page.getByRole('button',{name:'LURE RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'LURE RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'RELEASE',exact:true}).tap();
  await page.getByRole('button',{name:'HEIGHT DOWN',exact:true}).tap();
  await page.getByRole('button',{name:'LURE LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'RELEASE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
test('touch controls can be used to deliberately miss and restart',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Falconry Flight Coach');
  await page.getByRole('button',{name:'Play Pocket Falconry Flight Coach',exact:true}).tap();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'RELEASE',exact:true}).tap();
  await expect(page.locator('#overlay-message')).toContainText(/three missed recalls/i);
  await page.getByRole('button',{name:/play again/i}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.getByRole('button',{name:'HEIGHT UP',exact:true})).toBeVisible();
});
