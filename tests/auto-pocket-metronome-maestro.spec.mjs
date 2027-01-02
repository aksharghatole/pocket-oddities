import {test, expect} from '@playwright/test';

test('320px Android touchscreen completes all three metronome bars', async ({page}) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.goto('/');
  await page.getByRole('button', {name: 'Play Pocket Metronome Maestro', exact: true}).tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  // Set each tempo before its bar. Leave room for the real touch dispatch latency.
  for (let i = 0; i < 4; i++) await controls.nth(0).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(750); await controls.nth(2).tap(); }
  for (let i = 0; i < 6; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(600); await controls.nth(2).tap(); }
  for (let i = 0; i < 6; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  // At 120 BPM the target gap is 500 ms; Playwright tap itself contributes
  // dispatch time, so the explicit wait is shorter to keep the full gap on beat.
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(220); await controls.nth(2).tap(); }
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
