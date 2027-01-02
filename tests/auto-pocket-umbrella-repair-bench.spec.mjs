import {test,expect} from '@playwright/test';

async function openGame(page){
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Umbrella Repair Bench');
  await page.getByRole('button',{name:'Play Pocket Umbrella Repair Bench',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Umbrella Repair Bench');
}

test('compact Android touch completes all three umbrella repairs',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openGame(page);
  const buttons=page.locator('#game-controls .control-btn');
  await expect(buttons).toHaveCount(5);
  const repairs=[[0,1,3],[1,2,0],[3,0,2]];
  for(const order of repairs){
    for(const index of order) await buttons.nth(index).tap();
  }
  await expect(page.getByText(/All three umbrellas are weather-ready/i)).toBeVisible();
  await expect(page.locator('#best')).toHaveText('60');
  expect(errors).toEqual([]);
});

test('compact Android touch handles wrong tools and restart',async({page})=>{
  await openGame(page);
  const buttons=page.locator('#game-controls .control-btn');
  await expect(buttons).toHaveCount(5);
  for(let i=0;i<3;i++) await buttons.nth(1).tap();
  await expect(page.getByText(/Three repair attempts went wrong/i)).toBeVisible();
  await page.getByRole('button',{name:/Play again/i}).tap();
  await expect(buttons).toHaveCount(5);
  await buttons.nth(0).tap();
  await expect(page.getByText(/Repair steps 1\/3/i)).toBeVisible();
});

test('compact Android touch exposes restart control during play',async({page})=>{
  await openGame(page);
  const buttons=page.locator('#game-controls .control-btn');
  await buttons.nth(0).tap();
  await buttons.nth(4).tap();
  await expect(page.getByText(/Repair steps 0\/3/i)).toBeVisible();
});