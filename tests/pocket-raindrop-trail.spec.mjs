import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Raindrop Trail');
  await page.getByRole('button',{name:'Play Pocket Raindrop Trail'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Raindrop Trail');
}
async function tapTile(page,x,y){
  const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
  await page.locator('#arena').tap({position:{x:box.width*(55+58*x)/360,y:box.height*(143+58*y)/450}});
}
test('Pocket Raindrop Trail reaches the flower by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const [x,y] of [[0,1],[0,2],[1,2],[2,2],[2,3],[3,3],[4,3],[4,4]])await tapTile(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});
test('Pocket Raindrop Trail is blocked by stone and restarts',async({page})=>{
  await openGame(page);
  await tapTile(page,1,0);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});