import{test,expect}from'@playwright/test';
test('Pocket Go Garden accepts compact Android touch moves and pass controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Go Garden');
 await page.getByRole('button',{name:'Play Pocket Go Garden',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Go Garden');
 const arena=await page.locator('#arena').boundingBox();
 await page.touchscreen.tap(arena.x+arena.width*.5,arena.y+arena.height*.56);
 await page.getByRole('button',{name:'PASS TURN'}).tap();
 await expect(page.locator('#play-screen')).toBeVisible();
 await page.getByRole('button',{name:'RESTART'}).tap();
 await expect(page.locator('#play-screen')).toBeVisible();
});
