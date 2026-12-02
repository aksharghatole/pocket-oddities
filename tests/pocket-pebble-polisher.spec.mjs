import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pebble Polisher');
  await page.getByRole('button',{name:'Play Pocket Pebble Polisher'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pebble Polisher');
}
async function tapStone(page,index){
  const box=await page.locator('#arena').boundingBox();
  const col=index%3,row=Math.floor(index/3);
  await page.locator('#arena').tap({position:{x:box.width*(70+col*110)/360,y:box.height*(176+row*70)/450}});
}
test('thumb rubs all nine stones smooth',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await start(page);
  for(const i of [0,1,1,2,3,3,4,5,5,6,7,7,8])await tapStone(page,i);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('39');
  expect(errors).toEqual([]);
});
test('over-rubbing three smooth stones ends the polishing session',async({page})=>{
  await start(page);
  for(const i of [0,0,0,0])await tapStone(page,i);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
