import {test,expect} from '@playwright/test';
test('Pocket Cathedral Glasswright completes three windows with Android touch input',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cathedral Glasswright');
 await page.getByRole('button',{name:'Play Pocket Cathedral Glasswright',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Cathedral Glasswright');
 const patterns=[[0,1,2,1,2,3,2,3,0],[3,2,1,0,1,2,3,0,1],[1,3,0,2,0,3,1,2,3]];
 const colors=['GOLD','RUBY','JADE','SAPPHIRE'];
 for(const pattern of patterns){
  for(let i=0;i<9;i++){
   await page.getByRole('button',{name:colors[pattern[i]],exact:true}).tap();
   await page.locator('canvas').tap({position:{x:91+(i%3)*60,y:255+Math.floor(i/3)*55}});
  }
 }
 await expect(page.locator('#score')).toHaveText('60');
 await page.getByRole('button',{name:'RESTART',exact:true}).tap();
 await expect(page.locator('#play-screen')).toBeVisible();
});
