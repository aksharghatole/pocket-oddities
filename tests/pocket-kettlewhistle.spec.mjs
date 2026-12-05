import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Kettlewhistle');
  await page.getByRole('button', { name: 'Play Pocket Kettlewhistle' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Kettlewhistle');
  await expect(page.locator('#clock')).toHaveText('55s');
}

async function warmCup(page) {
  for(let i=0;i<5;i++) await page.getByRole('button',{name:'HEAT',exact:true}).tap();
  await page.getByRole('button',{name:'POUR',exact:true}).tap();
}

test('serve three cups in the safe temperature band with touch controls',async({page})=>{
  await start(page);
  await warmCup(page);
  await warmCup(page);
  await warmCup(page);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three perfect cups');
  await expect(page.locator('#score')).toHaveText('75');
});

test('three cold pours end the shift and restart resets the kettle',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'POUR',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('ran out of patient customers');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('55s');
  await page.getByRole('button',{name:'HEAT',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
