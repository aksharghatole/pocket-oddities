import {test,expect} from '@playwright/test';
async function openGame(page){
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Astrolabe Navigator');
 await page.getByRole('button',{name:'Play Pocket Astrolabe Navigator',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Astrolabe Navigator');
}
async function adjust(controls,downIndex,upIndex,current,target){
 const index=target<current?downIndex:upIndex;
 for(let i=0;i<Math.abs(target-current);i++)await controls.nth(index).tap();
}
test('compact Android touchscreen calibrates all three astrolabe port fixes',async({page})=>{
 await openGame(page);
 const controls=page.locator('#game-controls .control-btn');
 await expect(controls).toHaveCount(5);
 const targets=[[18,42],[32,58],[47,23]];
 let current=[30,30];
 for(const [latitude,altitude] of targets){
  await adjust(controls,0,1,current[0],latitude);
  await adjust(controls,2,3,current[1],altitude);
  await controls.nth(4).tap();
  current=[30,30];
 }
 await expect(page.getByText(/Three port fixes confirmed/i)).toBeVisible();
});
test('compact Android touchscreen rejects three bad fixes and restarts',async({page})=>{
 await openGame(page);
 const controls=page.locator('#game-controls .control-btn');
 for(let i=0;i<3;i++)await controls.nth(4).tap();
 await expect(page.getByText(/Three fixes were outside the observation/i)).toBeVisible();
 await page.getByRole('button',{name:/Play again/i}).tap();
 await expect(controls).toHaveCount(5);
});
