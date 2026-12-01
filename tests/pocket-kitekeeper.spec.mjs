import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kitekeeper');
  await page.getByRole('button',{name:'Play Pocket Kitekeeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Kitekeeper');
}
async function tapArena(page,x,y){
  const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
  await page.locator('#arena').tap({position:{x:box.width*x/360,y:box.height*y/450}});
}
test('Pocket Kitekeeper catches all wind ribbons with touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const [x,y] of [[82,296],[278,213],[112,126]])await tapArena(page,x,y);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Kitekeeper ends after three missed gusts and can restart',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await tapArena(page,320,360);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});