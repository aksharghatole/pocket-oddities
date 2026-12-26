import {test,expect} from '@playwright/test';

async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fourfold');
 await page.getByRole('button',{name:'Play Pocket Fourfold'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Fourfold');
 await expect(page.locator('#clock')).toHaveText('120s');
}
async function tapGrid(page,x,y){
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*x/360,y:box.y+box.height*y/450,id:1}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
}
async function tapControl(page,index){
 const controls=page.locator('#game-controls');
 await controls.scrollIntoViewIfNeeded();
 await controls.locator('button').nth(index).tap();
}
async function fill(page,index,value){
 const col=index%4,row=Math.floor(index/4);
 await tapGrid(page,40+(col+.5)*70,145+(row+.5)*70);
 await tapControl(page,value-1);
}

test('touch through three compact Sudoku grids',async({page})=>{
 await start(page);
 const rounds=[
  [[0,1],[5,4],[10,4],[15,1]],
  [[1,3],[4,4],[11,4],[14,3]],
  [[2,1],[7,4],[8,4],[13,1]]
 ];
 for(const round of rounds) for(const [index,value] of round) await fill(page,index,value);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three wrong entries end the game and restart clears the board',async({page})=>{
 await start(page);
 await fill(page,0,2);
 await tapControl(page,1);
 await tapControl(page,1);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
});
