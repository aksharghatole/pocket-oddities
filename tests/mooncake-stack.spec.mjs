import {test,expect} from '@playwright/test';
test('Mooncake Stack stacks a centered cake on a touch drop',async({page})=>{
  // Keep the moving cake at its initial centered position.
  await page.addInitScript(()=>{
    let nextFrame;
    window.requestAnimationFrame=callback=>{nextFrame=callback;return 0};
    window.drawMooncakeFrame=()=>nextFrame(performance.now());
  });
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Mooncake Stack');
  await page.getByRole('button',{name:'Play Mooncake Stack',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Mooncake Stack');
  await page.getByRole('button',{name:'DROP',exact:true}).tap();
  await page.evaluate(()=>window.drawMooncakeFrame());
  await expect(page.locator('#score')).toHaveText('144');
  await expect(page.locator('#game-overlay')).toBeHidden();
  expect(errors).toEqual([]);
});
