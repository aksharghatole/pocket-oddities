import {test,expect} from '@playwright/test';
test('Pocket Fencing Maestro completes three parry-riposte exchanges with Android touch input',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fencing Maestro');
 await page.getByRole('button',{name:'Play Pocket Fencing Maestro',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Fencing Maestro');
 for(const lane of ['HIGH','LOW','LOW']){
  await page.getByRole('button',{name:'PARRY '+lane,exact:true}).tap();
  await page.getByRole('button',{name:'RIPOSTE',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
 await page.getByRole('button',{name:'RESTART',exact:true}).tap();
 await expect(page.locator('#play-screen')).toBeVisible();
});
