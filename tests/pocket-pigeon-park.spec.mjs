import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pigeon Park');
  await page.getByRole('button',{name:'Play Pocket Pigeon Park'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pigeon Park');
}
async function tapTile(page,col,row){
  const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
  await page.locator('#arena').tap({position:{x:box.width*(75+col*72)/360,y:box.height*(153+row*56)/450}});
}
test('Pocket Pigeon Park guides the flock to the nest with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(let i=0;i<4;i++)await tapTile(page,1,1);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
test('Pocket Pigeon Park closes after ten wasted gusts and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<10;i++)await tapTile(page,0,0);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});