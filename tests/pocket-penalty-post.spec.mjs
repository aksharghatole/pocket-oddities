import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Penalty Post');
  await page.getByRole('button', { name: 'Play Pocket Penalty Post' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Penalty Post');
  await expect(page.locator('#clock')).toHaveText('90s');
}

test('read the keeper and score five Android touch kicks', async ({ page }) => {
  await start(page);
  for (const lane of ['Left corner', 'Center slot', 'Left corner', 'Center slot', 'Right corner']) {
    await page.getByRole('button', { name: lane, exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('shootout is yours');
});

test('five shots into covered lanes lose and restart clears the shootout', async ({ page }) => {
  await start(page);
  for (const lane of ['Center slot', 'Left corner', 'Right corner', 'Left corner', 'Center slot']) {
    await page.getByRole('button', { name: lane, exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three were needed');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('90s');
  await expect(page.locator('#game-title')).toHaveText('Pocket Penalty Post');
});
