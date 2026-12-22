import {test,expect} from '@playwright/test';
test('compact Android can select clay bands, widen and fire a vessel',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pottery Wheel');
  await page.getByRole('button',{name:'Play Pocket Pottery Wheel',exact:true}).first().tap();
  await page.getByRole('button',{name:'FOOT',exact:true}).tap();
  await page.getByRole('button',{name:'NARROWER',exact:true}).tap();
  await page.getByRole('button',{name:'BELLY',exact:true}).tap();
  await page.getByRole('button',{name:'WIDER',exact:true}).tap();
  await page.getByRole('button',{name:'RIM',exact:true}).tap();
  await page.getByRole('button',{name:'WIDER',exact:true}).tap();
  await page.getByRole('button',{name:'FIRE POT',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('70');
  await expect(page.locator('#game-title')).toHaveText('Pocket Pottery Wheel');
});
