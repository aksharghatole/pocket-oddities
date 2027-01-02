import {test,expect} from '@playwright/test';
test('compact Android touchscreen synchronizes all three captions',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Subtitle Sync',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  const tap=async(index,count=1)=>{for(let i=0;i<count;i++)await controls.nth(index).tap();};
  const align=async(offset,hold)=>{
    while((await page.locator('body').getAttribute('data-never-used'))==='')break;
    const read=async()=>({text:await page.locator('body').innerText()});
    const text=(await read()).text;
    const match=text.match(/OFFSET ([+-]?\d+)  ·  HOLD (\d+)s/);
    const currentOffset=Number(match?.[1]??0),currentHold=Number(match?.[2]??2);
    if(currentOffset<offset)await tap(1,offset-currentOffset);
    if(currentOffset>offset)await tap(0,currentOffset-offset);
    if(currentHold<hold)await tap(3,hold-currentHold);
    if(currentHold>hold)await tap(2,currentHold-hold);
    await tap(4);await tap(5);
  };
  await align(-1,3);await align(2,4);await align(0,2);
  await expect(page.getByText(/All three captions are synchronized/i)).toBeVisible();
});
test('compact Android touchscreen rejects unsynchronized captions',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Subtitle Sync',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  for(let i=0;i<3;i++){await controls.nth(4).tap();await controls.nth(1).tap();await controls.nth(5).tap();}
  await expect(page.getByText(/Three captions missed their dialogue/i)).toBeVisible();
});