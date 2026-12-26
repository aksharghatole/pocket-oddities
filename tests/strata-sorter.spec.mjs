import {test,expect} from '@playwright/test';

const spots=[[70,190],[180,190],[290,190],[125,300],[235,300]];
const orders=[[1,3,4,0,2],[2,4,0,3,1],[3,1,2,4,0]];
async function openGame(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Strata Sorter');
 await page.getByRole('button',{name:'Play Strata Sorter'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Strata Sorter');
}
async function pick(page,index){
 const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
 const [x,y]=spots[index];await page.locator('#arena').tap({position:{x:box.width*x/360,y:box.height*y/450}});
}

test('Strata Sorter reads depth order across three sites with touch',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await openGame(page);
 for(const order of orders)for(const i of order)await pick(page,i);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});

test('Strata Sorter ends after three wrong digs and restarts',async({page})=>{
 await openGame(page);
 for(let i=0;i<3;i++)await pick(page,0);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
});