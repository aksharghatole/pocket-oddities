import {test,expect} from '@playwright/test';
const routes=[[[0,'H'],[2,'F'],[1,'H'],[3,'F']],[[2,'H'],[0,'F'],[3,'H'],[1,'F']],[[1,'H'],[3,'F'],[0,'H'],[2,'F']]];
async function playRoute(page,route){
 for(const [hold,limb] of route){
  await page.getByRole('button',{name:['BLUE HOLD','GOLD HOLD','MINT HOLD','CORAL HOLD'][hold],exact:true}).tap();
  await page.getByRole('button',{name:limb==='H'?'HAND':'FOOT',exact:true}).tap();
  await page.getByRole('button',{name:'PLACE MOVE',exact:true}).tap();
 }
 await page.getByRole('button',{name:'TEST ROUTE',exact:true}).tap();
}
test('compact Android touchscreen sets all three climbing routes',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Climbing Route Setter');
 await page.getByRole('button',{name:'Play Pocket Climbing Route Setter',exact:true}).tap();
 for(const route of routes)await playRoute(page,route);
 await expect(page.locator('#overlay-message')).toContainText('Three clean routes set');
 await expect(page.locator('#score')).toHaveText('60');
});
test('three unsafe route tests end the session and restart works',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Climbing Route Setter');
 await page.getByRole('button',{name:'Play Pocket Climbing Route Setter',exact:true}).tap();
 for(let i=0;i<3;i++){
  for(let j=0;j<4;j++){await page.getByRole('button',{name:'BLUE HOLD',exact:true}).tap();await page.getByRole('button',{name:'HAND',exact:true}).tap();await page.getByRole('button',{name:'PLACE MOVE',exact:true}).tap();}
  await page.getByRole('button',{name:'TEST ROUTE',exact:true}).tap();
 }
 await expect(page.locator('#overlay-message')).toContainText('Three unsafe route tests');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-controls')).toContainText('TEST ROUTE');
 await expect(page.locator('#score')).toHaveText('0');
});
