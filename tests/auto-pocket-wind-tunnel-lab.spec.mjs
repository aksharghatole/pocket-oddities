import {test,expect} from '@playwright/test';
async function open(page){
 await page.setViewportSize({width:320,height:700});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Tunnel Lab');
 await page.getByRole('button',{name:'Play Pocket Wind Tunnel Lab',exact:true}).tap();
}
async function setValue(buttons,minus,plus,current,target){
 const index=target<current?minus:plus;
 for(let i=0;i<Math.abs(target-current);i++)await buttons.nth(index).tap();
}
test('compact Android touch completes all three wind-tunnel runs for 60 points',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);
 const buttons=page.locator('#game-controls .control-btn');await expect(buttons).toHaveCount(5);
 let angle=6,flap=1;
 for(const [a,f] of [[4,1],[7,2],[9,0]]){
  await setValue(buttons,0,1,angle,a);await setValue(buttons,2,3,flap,f);
  await buttons.nth(4).tap();angle=6;flap=1;
 }
 await expect(page.getByText(/All three airfoils passed the tunnel/i)).toBeVisible();
 await expect(page.locator('#best')).toHaveText('60');expect(errors).toEqual([]);
});
test('compact Android touch can fail and restart a tunnel session',async({page})=>{
 await open(page);const buttons=page.locator('#game-controls .control-btn');
 for(let i=0;i<3;i++)await buttons.nth(4).tap();
 await expect(page.getByText(/Three tunnel tests missed their target/i)).toBeVisible();
 await page.getByRole('button',{name:/Play again/i}).tap();
 await expect(buttons).toHaveCount(5);await expect(page.locator('#score')).toHaveText('0');
});
