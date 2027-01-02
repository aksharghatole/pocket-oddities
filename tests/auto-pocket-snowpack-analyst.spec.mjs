import {test,expect} from '@playwright/test';
test('Android-sized touchscreen completes all three snowpack training cases',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Snowpack Analyst');
 await page.getByRole('button',{name:'Play Pocket Snowpack Analyst',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Snowpack Analyst');
 const cases=[{depth:2,taps:2,route:0},{depth:3,taps:0,route:1},{depth:1,taps:1,route:2}];
 for(const c of cases){
  for(let n=0;n<c.depth;n++)await page.getByRole('button',{name:'PROBE +15 CM',exact:true}).tap();
  for(let n=0;n<c.taps;n++)await page.getByRole('button',{name:'TAPS +1',exact:true}).tap();
  for(let n=0;n<c.route;n++)await page.getByRole('button',{name:'NEXT ROUTE',exact:true}).tap();
  await page.getByRole('button',{name:'ASSESS CASE',exact:true}).tap();
 }
 await expect(page.locator('#game-overlay')).toContainText(/complete|60/i);
});
test('Android touchscreen can restart after three rejected assessments',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Snowpack Analyst');
 await page.getByRole('button',{name:'Play Pocket Snowpack Analyst',exact:true}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'ASSESS CASE',exact:true}).tap();
 await page.getByRole('button',{name:/restart/i}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Snowpack Analyst');
});