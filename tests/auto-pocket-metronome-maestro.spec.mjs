import {test, expect} from '@playwright/test';

test('320px Android touchscreen completes all three metronome bars', async ({page}) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.goto('/');
  await page.getByRole('button', {name: 'Play Pocket Metronome Maestro', exact: true}).tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);

  // Waltz: 72 BPM (four 4-BPM steps down from the default 88).
  for (let i = 0; i < 4; i++) await controls.nth(0).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(830); await controls.nth(2).tap(); }

  // March: 96 BPM.
  for (let i = 0; i < 6; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(625); await controls.nth(2).tap(); }

  // Finale: 120 BPM.
  for (let i = 0; i < 6; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(500); await controls.nth(2).tap(); }

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});

test('Android touch controls reject three off-tempo starts', async ({page}) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.goto('/');
  await page.getByRole('button', {name: 'Play Pocket Metronome Maestro', exact: true}).tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  for (let i = 0; i < 3; i++) await controls.nth(2).tap();
  await expect(page.locator('#overlay-title')).toBeVisible();
});
