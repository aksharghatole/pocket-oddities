import {test,expect} from '@playwright/test';
test('Pocket Kerning Studio completes three wordmarks with Android touch controls',async({page})=>{
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kerning Studio');
await page.getByRole('button',{name:'Play Pocket Kerning Studio'}).tap();
await expect(page.locator('#game-title')).toHaveText('Pocket Kerning Studio');
const arena=page.locator('#arena'),box=await arena.boundingBox();
const tap=(x,y)=>arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
for(const [target] of [[-2],[2],[-1]]){if(target<0)for(let i=0;i<Math.abs(target);i++)await tap(72,364);if(target>0)for(let i=0;i<target;i++)await tap(288,364);await tap(180,364);}
await expect(page.locator('#overlay-title')).toHaveText('You did it!');
await expect(page.locator('#overlay-message')).toContainText('Three wordmarks');expect(errors).toEqual([]);
});
test('Pocket Kerning Studio ends after three incorrect proofs',async({page})=>{
await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kerning Studio');await page.getByRole('button',{name:'Play Pocket Kerning Studio'}).tap();
const arena=page.locator('#arena'),box=await arena.boundingBox(),tap=(x,y)=>arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
for(let i=0;i<3;i++){await tap(288,364);await tap(180,364);}
await expect(page.locator('#overlay-title')).toHaveText('Game over');
});