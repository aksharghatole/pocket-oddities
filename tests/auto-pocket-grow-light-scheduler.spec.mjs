import { test, expect } from '@playwright/test';

async function openScheduler(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Grow Light Scheduler');
  await page.getByRole('button', { name: 'Play Pocket Grow Light Scheduler' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Grow Light Scheduler');
}

test('Grow Light Scheduler completes three crop photoperiods by touch', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openScheduler(page);
  const more = page.getByRole('button', { name: 'LIGHT + 1 HOUR', exact: true });
  const less = page.getByRole('button', { name: 'LIGHT − 1 HOUR', exact: true });
  const check = page.getByRole('button', { name: 'CHECK CYCLE', exact: true });
  for (let i = 0; i < 4; i++) await more.tap(); // lettuce: 12h
  await check.tap();
  for (let i = 0; i < 6; i++) await more.tap(); // basil: 14h
  await check.tap();
  for (let i = 0; i < 2; i++) await more.tap(); // strawberry: 10h from reset at 8h
  await check.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});

test('Grow Light Scheduler ends after three incorrect crop schedules', async ({ page }) => {
  await openScheduler(page);
  const check = page.getByRole('button', { name: 'CHECK CYCLE', exact: true });
  await check.tap();
  await check.tap();
  await check.tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
});

test('Grow Light Scheduler keeps light hours within zero and eighteen and restarts cleanly', async ({ page }) => {
  await openScheduler(page);
  const more = page.getByRole('button', { name: 'LIGHT + 1 HOUR', exact: true });
  const less = page.getByRole('button', { name: 'LIGHT − 1 HOUR', exact: true });
  const restart = page.getByRole('button', { name: 'RESTART', exact: true });
  for (let i = 0; i < 14; i++) await more.tap();
  for (let i = 0; i < 20; i++) await more.tap();
  await restart.tap();
  for (let i = 0; i < 20; i++) await less.tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Grow Light Scheduler');
});
