import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Coral Cartographer');
  await page.getByRole('button', { name: 'Play Pocket Coral Cartographer' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Coral Cartographer');
  await expect(page.locator('#clock')).toHaveText('55s');
}

async function swim(page, direction, count = 1) {
  const label = { north: '▲ NORTH', south: '▼ SOUTH', west: '◀ WEST', east: 'EAST ▶' }[direction];
  for (let i = 0; i < count; i++) await page.getByRole('button', { name: label, exact: true }).tap();
}

test('maps four landmarks with thumb-friendly directional controls', async ({ page }) => {
  await start(page);
  await swim(page, 'east');
  await swim(page, 'north', 2);
  await swim(page, 'east', 3);
  await swim(page, 'north', 2);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four reef landmarks');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three dark-coral bumps end the survey and restart returns to the diver', async ({ page }) => {
  await start(page);
  await swim(page, 'east');
  await swim(page, 'south');
  await swim(page, 'east');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await swim(page, 'east');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
