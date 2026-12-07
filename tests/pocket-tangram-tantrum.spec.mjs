import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tangram Tantrum');
  await page.getByRole('button',{name:'Play Pocket Tangram Tantrum'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tangram Tantrum');
}
async function tapAt(page,x,y){
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}
async function rotate(page){await page.getByRole('button',{name:'ROTATE',exact:true}).tap();}
test('fit all four pieces with touch selection, rotation, and placement',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 await tapAt(page,270,166);await rotate(page);await tapAt(page,34,158);
 await tapAt(page,270,218);await tapAt(page,162,158);
 await tapAt(page,270,270);await tapAt(page,34,254);
 await tapAt(page,270,322);await tapAt(page,162,222);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Sixteen glass tiles fitted');
 await expect(page.locator('#best')).toHaveText('16');expect(errors).toEqual([]);
});
test('five bad placements end the puzzle and restart restores the board',async({page})=>{
 await start(page);
 await tapAt(page,270,166);
 for(let n=0;n<5;n++)await tapAt(page,34,158);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});