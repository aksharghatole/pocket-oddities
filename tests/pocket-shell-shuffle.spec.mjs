import { test, expect } from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shell Shuffle');
 await page.getByRole('button',{name:'Play Pocket Shell Shuffle'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Shell Shuffle');
}
async function chooseAfterShuffle(page,label){
 await page.waitForTimeout(1900);
 await page.getByRole('button',{name:label,exact:true}).tap();
}
test('track the pearl through three Android touch rounds',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 for(const [choice] of [['CUP LEFT'],['CUP RIGHT'],['CUP RIGHT']])await chooseAfterShuffle(page,choice);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('30');expect(errors).toEqual([]);
});
test('three empty picks end the shell game and restart it',async({page})=>{
 await start(page);await chooseAfterShuffle(page,'CUP RIGHT');
 await page.getByRole('button',{name:'CUP RIGHT',exact:true}).tap();
 await page.getByRole('button',{name:'CUP RIGHT',exact:true}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
