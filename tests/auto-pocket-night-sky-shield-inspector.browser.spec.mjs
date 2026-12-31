import {test,expect} from '@playwright/test';
test('Pocket Night-Sky Shield Inspector completes three lighting audits with Android touch input',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Night-Sky Shield Inspector');
 await page.getByRole('button',{name:'Play Pocket Night-Sky Shield Inspector',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Night-Sky Shield Inspector');
 for(const [turns,shield] of [[2,true],[1,false],[3,true]]){
  for(let i=0;i<turns;i++)await page.getByRole('button',{name:'ROTATE BEAM',exact:true}).tap();
  if(shield)await page.getByRole('button',{name:'TOGGLE SHIELD',exact:true}).tap();
  await page.getByRole('button',{name:'TEST LIGHT',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
 await page.getByRole('button',{name:'RESTART',exact:true}).tap();
 await expect(page.locator('#play-screen')).toBeVisible();
});
