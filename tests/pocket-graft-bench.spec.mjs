import {test,expect} from '@playwright/test';
async function start(page){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Graft Bench');
  await page.getByRole('button',{name:'Play Pocket Graft Bench'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Graft Bench');
  return errors;
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('graft all three orchard pairs with precise touch adjustments',async({page})=>{
  const errors=await start(page);
  await press(page,'JOIN GRAFT');
  await press(page,'SHIFT RIGHT ▶');await press(page,'↶ TILT LEFT');await press(page,'JOIN GRAFT');
  await press(page,'◀ SHIFT LEFT');await press(page,'TILT RIGHT ↷');await press(page,'JOIN GRAFT');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('300');
  expect(errors).toEqual([]);
});
test('three misaligned joins spoil the grafting shift',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) { await press(page,'SHIFT RIGHT ▶'); await press(page,'JOIN GRAFT'); }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
});
test('restart restores the first graft and touch controls',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) { await press(page,'SHIFT RIGHT ▶'); await press(page,'JOIN GRAFT'); }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Graft Bench');
});
