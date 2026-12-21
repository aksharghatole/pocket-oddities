import {test,expect} from '@playwright/test';
test('Constellation Tracer accepts compact Android star taps and undo',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Constellation Tracer');
 await page.getByRole('button',{name:'Play Pocket Constellation Tracer',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Constellation Tracer');
 const canvas=page.locator('#arena'),box=await canvas.boundingBox();
 await canvas.tap({position:{x:box.width*70/360,y:box.height*205/450}});
 await expect(page.locator('#instruction')).toContainText(/star|connected|constellation/i);
 await page.getByRole('button',{name:'UNDO LAST STAR'}).tap();
 await expect(page.locator('#instruction')).toContainText(/removed|star|constellation/i);
});
