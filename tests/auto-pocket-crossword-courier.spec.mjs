import {test,expect} from '@playwright/test';
test('compact Android touchscreen solves the interlocking crossword',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Crossword Courier');
 await page.getByRole('button',{name:'Play Pocket Crossword Courier',exact:true}).tap();
 const arena=page.locator('#arena');
 const box=await arena.boundingBox();
 for(const [x,y] of [[113,196],[157,196],[201,196],[157,240],[157,284],[201,284],[245,284]]){
  await arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
 }
 await page.getByRole('button',{name:'CHECK GRID',exact:true}).tap();
 await expect(page.locator('#overlay-message')).toContainText('All three clues interlock');
});
test('three incorrect grids end the delivery and restart restores the puzzle',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Crossword Courier');
 await page.getByRole('button',{name:'Play Pocket Crossword Courier',exact:true}).tap();
 const check=page.getByRole('button',{name:'CHECK GRID',exact:true});
 await check.tap();await check.tap();await check.tap();
 await expect(page.locator('#overlay-message')).toContainText('Three incorrect grids');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-controls')).toContainText('CHECK GRID');
 await expect(page.locator('#score')).toHaveText('0');
});
