import { test, expect } from '@playwright/test';

const catches = [[180,225],[78,142],[282,150],[92,310],[270,315],[180,132]];

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Dodgebutton');
  await page.getByRole('button', { name: 'Play Pocket Dodgebutton' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Dodgebutton');
  await expect(page.locator('#clock')).toHaveText('75s');
}

async function tapCanvas(page, x, y) {
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: x * box.width / 360, y: y * box.height / 450 } });
}

test('catch the dodging button six times with Android touch input', async ({ page }) => {
  await start(page);
  for (const [x,y] of catches) await tapCanvas(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('defeated the button');
});

test('three slips end the ragebait run and restart it', async ({ page }) => {
  await start(page);
  for (let i=0;i<3;i++) await tapCanvas(page,10,10);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('escaped after 3 slips');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('75s');
});
