import {test,expect} from '@playwright/test';
test('Magnetic Field Mapper completes all three bearings with compact Android touch',async({page})=>{
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:320,height:680});await page.goto('/');
await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Magnetic Field Mapper');
await page.getByRole('button',{name:'Play Pocket Magnetic Field Mapper'}).tap();
await expect(page.locator('#game-title')).toHaveText('Pocket Magnetic Field Mapper');
const arena=page.locator('#arena'),box=await arena.boundingBox(),tap=(x,y)=>arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
for(const [turns] of [[6],[15],[22]]){for(let i=0;i<turns;i++)await tap(289,368);await tap(180,368);}
await expect(page.locator('#overlay-title')).toHaveText('You did it!');await expect(page.locator('#overlay-message')).toContainText('All three magnetic field');expect(errors).toEqual([]);
});
test('Magnetic Field Mapper ends after three incorrect bearings',async({page})=>{
await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Magnetic Field Mapper');await page.getByRole('button',{name:'Play Pocket Magnetic Field Mapper'}).tap();
const arena=page.locator('#arena'),box=await arena.boundingBox(),tap=(x,y)=>arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
for(let i=0;i<3;i++)await tap(180,368);
await expect(page.locator('#overlay-title')).toHaveText('Round over');
});
