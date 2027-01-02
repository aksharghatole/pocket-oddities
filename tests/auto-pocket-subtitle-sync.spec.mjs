import {test,expect} from '@playwright/test';
test('compact Android touchscreen synchronizes all three captions',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Subtitle Sync',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  const tap=async(index,count=1)=>{for(let i=0;i<count;i++)await controls.nth(index).tap();};
  await tap(0);await tap(3);await tap(4);await tap(5);
  await tap(1,2);await tap(3,2);await tap(4);await tap(5);
  await tap(4);await tap(5);
  await expect(page.getByText(/All three captions are synchronized/i)).toBeVisible();
});
test('compact Android touchscreen rejects three incorrect caption syncs',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Subtitle Sync',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  for(let i=0;i<3;i++){await controls.nth(4).tap();await controls.nth(1).tap();await controls.nth(5).tap();}
  await expect(page.getByText(/Three captions missed their dialogue/i)).toBeVisible();
});