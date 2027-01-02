import {test,expect} from '@playwright/test';
async function openGame(page){
 await page.setViewportSize({width:320,height:720});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Textile Dye Vat');
 await page.getByRole('button',{name:'Play Pocket Textile Dye Vat',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Textile Dye Vat');
}
async function adjust(buttons,down,up,current,target){
 const index=target<current?down:up;
 for(let i=0;i<Math.abs(target-current);i++)await buttons.nth(index).tap();
}
test('compact Android touch completes all three dye orders for 60 points',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await openGame(page);
 const buttons=page.locator('#game-controls .control-btn');await expect(buttons).toHaveCount(9);
 const targets=[[4,1,0,3],[0,5,1,2],[1,0,5,4]];
 let current=[2,2,2,3];
 for(const [r,y,b,h] of targets){
  await adjust(buttons,0,1,current[0],r);
  await adjust(buttons,2,3,current[1],y);
  await adjust(buttons,4,5,current[2],b);
  await adjust(buttons,6,7,current[3],h);
  await buttons.nth(8).tap();current=[2,2,2,3];
 }
 await expect(page.getByText(/All three cloth orders dyed to spec/i)).toBeVisible();
 await expect(page.locator('#best')).toHaveText('60');expect(errors).toEqual([]);
});
test('compact Android touch can spoil three swatches and restart',async({page})=>{
 await openGame(page);const buttons=page.locator('#game-controls .control-btn');
 for(let i=0;i<3;i++)await buttons.nth(8).tap();
 await expect(page.getByText(/Three swatches missed their colour/i)).toBeVisible();
 await page.getByRole('button',{name:/Play again/i}).tap();
 await expect(buttons).toHaveCount(9);await expect(page.locator('#score')).toHaveText('0');
});