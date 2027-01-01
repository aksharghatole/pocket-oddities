import {test,expect} from '@playwright/test';

test('compact Android touchscreen completes all three paddle orders',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paddle Carver');
  await page.getByRole('button',{name:'Play Pocket Paddle Carver',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Paddle Carver');

  await page.getByRole('button',{name:'WIDTH +',exact:true}).tap();
  await page.getByRole('button',{name:'LENGTH +',exact:true}).tap();
  await page.getByRole('button',{name:'FEATHER −',exact:true}).tap();
  await page.getByRole('button',{name:'TEST PADDLE',exact:true}).tap();

  await page.getByRole('button',{name:'WIDTH +',exact:true}).tap();
  await page.getByRole('button',{name:'LENGTH −',exact:true}).tap();
  await page.getByRole('button',{name:'FEATHER +',exact:true}).tap();
  await page.getByRole('button',{name:'TEST PADDLE',exact:true}).tap();

  await page.getByRole('button',{name:'WIDTH −',exact:true}).tap();
  await page.getByRole('button',{name:'WIDTH −',exact:true}).tap();
  await page.getByRole('button',{name:'LENGTH +',exact:true}).tap();
  await page.getByRole('button',{name:'LENGTH +',exact:true}).tap();
  await page.getByRole('button',{name:'FEATHER +',exact:true}).tap();
  await page.getByRole('button',{name:'TEST PADDLE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});

test('three bad paddle tests end the game and restart restores the workshop',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paddle Carver');
  await page.getByRole('button',{name:'Play Pocket Paddle Carver',exact:true}).tap();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'TEST PADDLE',exact:true}).tap();
  await expect(page.getByText(/Three test paddles failed/)).toBeVisible();
  await page.getByRole('button',{name:'RESTART',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('0');
});
