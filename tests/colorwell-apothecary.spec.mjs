import {test,expect} from '@playwright/test';

const centers=[52,137,222,307];
const scrambles=[
 [[0,3],[1,0],[1,3],[2,1],[0,2],[3,0],[2,3],[0,2]],
 [[1,3],[0,1],[2,0],[2,3],[1,2],[0,2],[3,0],[2,3],[1,3],[0,3]],
 [[2,3],[0,2],[1,0],[1,3],[2,1],[0,2],[3,0],[1,3],[2,1],[0,3]]
];
async function openGame(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Colorwell Apothecary');
 await page.getByRole('button',{name:'Play Colorwell Apothecary'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Colorwell Apothecary');
}
async function tapVial(page,index){
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await arena.tap({position:{x:box.width*centers[index]/360,y:box.height*235/450}});
}

test('Colorwell Apothecary sorts all three shelves using touch pours and undo',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await openGame(page);
 await tapVial(page,0);await tapVial(page,3);
 await expect(page.locator('#score')).not.toHaveText('0');
 await page.getByRole('button',{name:/UNDO/}).tap();
 for(const script of scrambles){
  for(const [from,to] of [...script].reverse()){
   await tapVial(page,to);await tapVial(page,from);
  }
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});

test('Colorwell Apothecary ends after three full-bottle spills',async({page})=>{
 await openGame(page);
 for(let i=0;i<3;i++){await tapVial(page,0);await tapVial(page,2);}
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
});