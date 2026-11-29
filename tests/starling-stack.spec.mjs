import {test,expect} from '@playwright/test';

test('Starling Stack places a safe rookery on five boards using touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Starling Stack');
 await page.getByRole('button',{name:'Play Starling Stack'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Starling Stack');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapCell=(row,col)=>arena.tap({position:{x:(76+52*col)*box.width/360,y:(144+52*row)*box.height/450}});
 const solutions=[[0,2,4,1,3],[1,3,0,2,4],[2,4,1,3,0],[3,0,2,4,1],[4,1,3,0,2]];
 for(const solution of solutions)for(let row=0;row<5;row++)await tapCell(row,solution[row]);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five peaceful rookeries');
 expect(errors).toEqual([]);
});
