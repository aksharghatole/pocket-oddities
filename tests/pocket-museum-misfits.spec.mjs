import {test,expect} from '@playwright/test';
async function openGame(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Museum of Misfits');
  await page.getByRole('button',{name:'Play Pocket Museum of Misfits'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Museum of Misfits');
}
async function tapCard(page,index){
  const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
  const col=index%3,row=Math.floor(index/3);
  await page.locator('#arena').tap({position:{x:box.width*(71+104*col)/360,y:box.height*(173+92*row)/450}});
}
test('Pocket Museum of Misfits finds six unusual artifacts by touch',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openGame(page);
  for(const index of [4,1,5,2,0,3])await tapCard(page,index);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('30');
  expect(errors).toEqual([]);
});
test('Pocket Museum of Misfits closes after three wrong cards and restarts',async({page})=>{
  await openGame(page);
  for(let i=0;i<3;i++)await tapCard(page,0);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});